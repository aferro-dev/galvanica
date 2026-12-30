import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import { HttpStatusEnum, ErrorCodeEnum } from "../common/constants"
import type { Request, Response } from "express"
import { ObjectId } from "mongodb"
import { EventEmitter } from "node:events"
import { ActivityEnum, MessageRoleEnum as Role, ReplyEnum as Status } from "@galvanica/chat/constants"
import type { TToolExecution } from "@galvanica/ai/tools/models"
import { INTERNAL_ERROR } from "@galvanica/common/constants"
import { z } from "zod"
import { circuit, library, libraryItem, folder, summary } from "@galvanica/circuit/view"
import { storedSchematic } from "@galvanica/schematic/view"
import { TOOL_TITLES } from "./constants"
import type { TActivity, TMessage, TToolResult } from "@galvanica/chat/view"
import type { IAiProvider, TCall, TStoredMessage } from "../ai/models"
import { AiProvider } from "../ai/providers"
import { ToolRegistry } from "../ai/tools/registry"
import { JobEnum } from "@galvanica/simulation/constants"
import { chatDAL, sessionDAL, userDAL } from "../initDB"
import { AppError, AppErrors } from "../common/error"
import { JobService } from "../common/jobs"
import { SessionService } from "../auth/session"
import type { TEditPrompt, TPrompt, TSendPrompt } from "@galvanica/chat/action"
import type { TStoredChat } from "./dal"

export const ChatService = (() => {

  const reading = (r: TToolResultMap[ToolNameEnum.Measure]) =>
    `${r.signal} · ${Number(r.value.toPrecision(6))} ${r.unit}`

  const describe = (result: TResult): string => {
    const { name, data } = result
    switch (name) {
      case ToolNameEnum.Measure: return reading(data)
      case ToolNameEnum.MeasureBatch: return data.map(reading).join("\n")
      case ToolNameEnum.VerifyCircuit: case ToolNameEnum.ReadVerification:
        return data.checks.map(check => check.reading ? reading(check.reading) + " · " + check.status : check.status).join("\n")
      case ToolNameEnum.ValidateCircuit: return data.valid ? "Valid" : data.issues.join("\n")
      case ToolNameEnum.ReadSimulation: case ToolNameEnum.RunSimulation: return data.analysis.type.toUpperCase() + " · " + data.status
      case ToolNameEnum.SweepParameter: case ToolNameEnum.OptimizeCircuit: case ToolNameEnum.ReadOptimization:
        return data.best ? data.parameters.map((p, i) => p.component + " · " + p.parameter + " = " + data.best!.values[i]).join("\n") : data.status
      case ToolNameEnum.ListSignals: return data.map(s => s.name).join(", ")
      default:
        if (typeof data === "object" && "total" in data) return String(data.total)
        return ""
    }
  }

  const argumentsFor = (name: string, input: string): TToolResult["input"] => {
    if (!input || !ToolRegistry.known(name)) return null
    let value: unknown
    try { value = JSON.parse(input) }
    catch { return null }
    const result = ToolRegistry.tools[name].schema.safeParse(value)
    return result.success ? result.data : null
  }

  const running = (name: string, index: number, input = ""): TToolResult => {
    return {
      id: String(index), name, title: ToolRegistry.known(name) ? TOOL_TITLES[name] : "Operation",
      status: Status.Running, input: argumentsFor(name, input), output: null, summary: ""
    }
  }

  const storedCircuit = circuit.partial({ layout: true, states: true })
  const storedItem = z.union([libraryItem, summary.extend({ folderId: z.string().nullable() })])
  const storedLibrary = library.extend({
    items: z.array(storedItem),
    folders: z.array(folder.extend({ items: z.array(storedItem) }))
  })
  const completed = (call: TToolExecution, index: number): TToolResult => {
    const item = running(call.name, index, call.arguments)
    item.status = call.failed ? call.output === "Stopped" ? Status.Stopped : Status.Failed : Status.Completed
    if (call.failed) {
      item.input = null
      return item
    }
    if (ToolRegistry.known(call.name)) {
      const output = ToolRegistry.tools[call.name].output
      const schema = output === circuit ? storedCircuit
        : output === library ? storedLibrary
        : output === libraryItem ? storedItem
        : call.name === ToolNameEnum.ReadSchematic ? storedSchematic : output
      const data = schema.parse(JSON.parse(call.output))
      if (call.name === ToolNameEnum.ExportSvg) item.image = String(data)
      else if (typeof data === "object" && "svg" in data) {
        const { svg, ...details } = data
        item.image = svg
        item.output = details
      } else item.output = data
      item.summary = describe({ name: call.name, data } as TResult)
    }
    return item
  }

  const toMessage = (message: TStoredMessage, pending: TToolResult[] = []): TMessage => {
    const { executions, ...fields } = message
    const activity = message.status === Status.Running ? activities.get(message.id) : undefined
    const createdAt = message.createdAt ?? new ObjectId(message.id).getTimestamp().toISOString()
    const durationMs = message.status === Status.Running ? Date.now() - Date.parse(createdAt) : message.durationMs ?? null
    return { ...fields, createdAt, durationMs, ...(activity && { activity }), toolResults: [...executions.map(completed), ...pending] }
  }

  const read = async (owner: ObjectId, id: string) => {
    const chat = await chatDAL.read(owner, id)
    return { ...chat, messages: chat.messages.map(item => toMessage(live.get(item.id) ?? item, pending.get(item.id))) }
  }

  const activities = new Map<string, TActivity>()
  const changes = new EventEmitter()
  type TTurn = {
    owner: ObjectId
    controller: AbortController
    replyId: string
    done?: Promise<void>
    save?: () => Promise<void>
  }
  const active = new Map<string, TTurn>()
  const canWrite = (owner: ObjectId) => !Array.from(active.values()).some(turn => turn.owner.equals(owner))

  const pending = new Map<string, TToolResult[]>()

  const live = new Map<string, TStoredMessage>()

  const errorMessage = (reply: TStoredMessage): TStoredMessage => ({
    ...JobService.stamp(), role: Role.Error, status: Status.Completed,
    circuitId: reply.circuitId, content: INTERNAL_ERROR, executions: []
  })

  const recover = async () => {
    for await (const { owner, _id } of chatDAL.recoveryCandidates()) {
      const document = await chatDAL.read(owner, _id.toHexString())
      const messages = document.messages.flatMap((message, index) => {
        if (message.status === Status.Running) {
          message.status = Status.Failed
          return [message, errorMessage(message)]
        }
        if (message.status === Status.Failed && document.messages[index + 1]?.role !== Role.Error) {
          const start = message.createdAt ?? new ObjectId(message.id).getTimestamp().toISOString()
          const createdAt = message.durationMs === undefined ? start : new Date(Date.parse(start) + message.durationMs).toISOString()
          return [message, { ...errorMessage(message), createdAt }]
        }
        return [message]
      })
      if (messages.length !== document.messages.length) await chatDAL.save(owner, { ...document, messages })
    }
  }

  const generate = async (provider: IAiProvider, turn: TTurn, chat: TStoredChat, reply: TStoredMessage & { createdAt: string }, token: string) => {
    const { owner, controller } = turn
    let saving = Promise.resolve()
    const save = () => {
      const write = saving.then(() => chatDAL.save(owner, chat))
      saving = write.catch(AppErrors.from).then(() => undefined)
      return write
    }
    turn.save = save
    const tools: TToolResult[] = []
    let activeCall: TCall | undefined
    const inputs = new Map<string, string>()
    pending.set(reply.id, tools)
    const signal = controller.signal
    const update = (phase: ActivityEnum, summary = "") => {
      const previous = activities.get(reply.id)
      activities.set(reply.id, {
        phase,
        summary: (previous?.summary ?? "") + summary
      })
    }
    try {
      while (true) {
        signal.throwIfAborted()
        let invoked = false
        activities.delete(reply.id)
        update(ActivityEnum.Waiting)
        changes.emit(reply.id)
        const positions = new Map<number, number>()
        await provider.stream(chat.messages, ToolRegistry.definitions, chat.circuitId, signal, async event => {
          signal.throwIfAborted()
          if (invoked && reply.queued?.length) return
          if (event.type === "activity") {
            if (event.phase === ActivityEnum.Heartbeat) return
            update(event.phase, event.summary)
          } else if (event.type === "preparing") {
            update(ActivityEnum.Preparing)
            const position = positions.get(event.index) ?? positions.size
            positions.set(event.index, position)
            const item = running(event.name, reply.executions.length + position)
            item.phase = ActivityEnum.Preparing
            inputs.set(item.id, event.input)
            item.input = argumentsFor(item.name, event.input)
            tools[position] = item
          } else if (event.type === "text") {
            update(ActivityEnum.Writing)
            reply.content += event.content
          } else {
            invoked = true
            update(ActivityEnum.Executing)
            tools[0] = { ...running(event.call.name, reply.executions.length, event.call.arguments), phase: ActivityEnum.Executing }
            activeCall = event.call
            changes.emit(reply.id)
            const { call } = event
            if (!ToolRegistry.known(call.name)) throw AppErrors.invalid("Unknown tool")
            const session = await sessionDAL.findActive(token)
            if (!session?.userId.equals(owner) || !await userDAL.byId(owner))
              throw new AppError("Unauthenticated", HttpStatusEnum.Unauthorized, ErrorCodeEnum.UNAUTHENTICATED)
            signal.throwIfAborted()
            const execute = ToolRegistry.parseCall(call.name, call.arguments)
            const value = await execute(owner, signal)
            signal.throwIfAborted()
            if (typeof value === "object" && "status" in value && value.status === JobEnum.Failed)
              throw new AppError("Tool execution failed", HttpStatusEnum.UnprocessableEntity, ErrorCodeEnum.TOOL_FAILED)
            tools.shift()
            activeCall = undefined
            reply.executions.push({ ...call, failed: false, output: JSON.stringify(value) })
            await save()
          }
          changes.emit(reply.id)
        })
        signal.throwIfAborted()
        if (reply.queued?.length) {
          const { queued, ...previous } = reply
          const next = JobService.stamp()
          const messages: TStoredMessage[] = queued.map(item => ({
            ...item, role: Role.User, status: Status.Completed, circuitId: chat.circuitId, executions: []
          }))
          chat.messages.splice(chat.messages.length - 1, 0, {
            ...previous, id: next.id, status: Status.Completed, durationMs: Date.now() - Date.parse(reply.createdAt)
          }, ...messages)
          delete reply.queued
          reply.content = ""
          reply.executions = []
          reply.createdAt = next.createdAt
          tools.length = 0
          inputs.clear()
          activities.delete(reply.id)
          await save()
          provider = AiProvider.create()
          continue
        }
        if (!invoked) {
          reply.status = Status.Completed
          return
        }
      }
    } catch (error) {
      if (!signal.aborted) {
        const failure = AppErrors.from(error)
        console.error("Failed to generate chat reply", {
          replyId: reply.id, phase: activities.get(reply.id)?.phase, code: failure.code,
          type: error instanceof Error ? error.name : typeof error,
          status: error instanceof Error && "status" in error ? error.status : failure.statusCode
        })
      }
      reply.status = controller.signal.aborted ? Status.Stopped : Status.Failed
      const tool = tools[0]
      if (tool) {
        const call = activeCall ?? { id: JobService.stamp().id, name: tool.name, arguments: inputs.get(tool.id) ?? "{}" }
        reply.executions.push({ ...call, failed: true,
          output: controller.signal.aborted ? "Stopped" : INTERNAL_ERROR })
      }
      tools.length = 0
    } finally {
      reply.durationMs = Date.now() - Date.parse(reply.createdAt)
      if (reply.status === Status.Failed) chat.messages.push(errorMessage(reply))
      try {
        await save()
      } finally {
        changes.emit(reply.id)
        active.delete(chat.circuitId)
        live.delete(reply.id)
        pending.delete(reply.id)
        activities.delete(reply.id)
      }
    }
  }

  const startReply = async (owner: ObjectId, id: string, input: TPrompt | (TEditPrompt & { messageId: string }), req: Request) => {
    const token = SessionService.getSessionToken(req)
    if (!token) throw new AppError("Sign in again", HttpStatusEnum.Unauthorized, ErrorCodeEnum.UNAUTHENTICATED)
    if (!canWrite(owner) || active.has(id)) throw new AppError("A reply is in progress", HttpStatusEnum.Conflict, ErrorCodeEnum.BUSY)
    const controller = new AbortController()
    const userStamp = JobService.stamp()
    const stamp = JobService.stamp()
    const turn: TTurn = { owner, controller, replyId: stamp.id }
    active.set(id, turn)
    try {
      const chat = await chatDAL.read(owner, id)
      const last = chat.messages.at(-1)
      if (last?.status === Status.Running) throw AppErrors.conflict()
      if ("messageId" in input) {
        if (last?.id !== input.lastMessageId) throw AppErrors.conflict()
        const index = chat.messages.findIndex(item => item.id === input.messageId && item.role === Role.User)
        if (index < 0) throw AppErrors.missing()
        chat.messages.length = index
      }
      const body = { content: input.content, circuitId: id }
      const reply: TStoredMessage & { createdAt: string } = {
        ...stamp, role: Role.Assistant, content: "", status: Status.Running,
        circuitId: body.circuitId, executions: []
      }
      chat.messages.push({ ...userStamp, role: Role.User, ...body, status: Status.Completed, executions: [] }, reply)
      const provider = AiProvider.create()
      await chatDAL.save(owner, chat, last?.id ?? null)
      live.set(reply.id, reply)
      turn.done = generate(provider, turn, chat, reply, token)
      void turn.done.catch(AppErrors.from)
      return { chat, reply }
    } catch (e) {
      active.delete(id)
      throw AppErrors.from(e)
    }
  }

  const send = async (owner: ObjectId, id: string, body: TSendPrompt, req: Request) => {
    if (body.replyId) {
      const turn = active.get(id)
      if (!turn?.save || !turn.owner.equals(owner) || turn.replyId !== body.replyId || turn.controller.signal.aborted)
        throw AppErrors.conflict()
      const current = live.get(turn.replyId)
      if (current?.status !== Status.Running) throw AppErrors.conflict()
      current.queued ??= []
      current.queued.push({ ...JobService.stamp(), content: body.content })
      changes.emit(turn.replyId)
      await turn.save()
      return toMessage(current, pending.get(turn.replyId))
    }
    const { reply } = await startReply(owner, id, body, req)
    return toMessage(reply)
  }

  const edit = async (owner: ObjectId, id: string, messageId: string, body: TEditPrompt, req: Request) => {
    const { chat } = await startReply(owner, id, { ...body, messageId }, req)
    return { ...chat, messages: chat.messages.map(item => toMessage(item)) }
  }

  const readReply = async (owner: ObjectId, id: string, replyId: string, req: Request, res: Response, stop = false) => {
    const turn = active.get(id)
    if (stop && turn?.replyId === replyId && turn.owner.equals(owner)) {
      turn.controller.abort()
      await turn.done
    }
    const saved = (await chatDAL.read(owner, id)).messages.find(m => m.id === replyId && m.role === Role.Assistant)
    if (!saved) throw AppErrors.missing()
    const current = live.get(replyId) ?? saved
    const snapshot = () => toMessage(current, pending.get(replyId))
    if (stop || !req.get("accept")?.includes("text/event-stream")) return snapshot()
    let latest: TMessage
    res.set({ "Content-Type": "text/event-stream", "X-Accel-Buffering": "no" })
    await new Promise<void>((resolve, reject) => {
      const detach = () => {
        changes.off(replyId, sendUpdate)
        res.off("close", close)
      }
      const close = () => {
        detach()
        resolve()
      }
      const sendUpdate = () => {
        try {
          latest = snapshot()
          if (!res.destroyed) res.write(`data: ${JSON.stringify(latest)}\n\n`)
          if (res.destroyed || current.status !== Status.Running || !live.has(replyId)) close()
        } catch (error) {
          detach()
          reject(AppErrors.from(error))
        }
      }
      changes.on(replyId, sendUpdate)
      res.once("close", close)
      sendUpdate()
    })
    res.end()
    return latest!
  }

  return { recover, read, send, edit, readReply, canWrite }
})()

type TToolResultMap = { [K in ToolNameEnum]: Awaited<ReturnType<(typeof ToolRegistry.tools)[K]["execute"]>> }
type TResult = { [K in ToolNameEnum]: { name: K, data: TToolResultMap[K] } }[ToolNameEnum]
