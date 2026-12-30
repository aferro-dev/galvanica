import { HttpStatusEnum, ErrorCodeEnum } from "../../../common/constants"
import { env } from "../../../initEnv"
import { ActivityEnum } from "@galvanica/chat/constants"
import { SSE_COMMENT, SYSTEM_PROMPT, OPEN_ROUTER_URL, DATA_PREFIX } from "../../constants"
import { REASONING_SUMMARY } from "./constants/reasoningSummary"
import { AppError } from "../../../common/error"
import type { IAiProvider, TCall } from "../../models"
import { OpenRouterAdapter } from "./adapter"

export const OpenRouterProvider = (() => {
  const stream: IAiProvider["stream"] = async (history, tools, circuitId, signal, emit) => {
    const response = await fetch(OPEN_ROUTER_URL, {
      method: "POST", signal, redirect: "error",
      headers: { Authorization: `Bearer ${env.OPEN_ROUTER_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: env.OPEN_ROUTER_MODEL, stream: true,
        messages: [{ role: "system", content: `${SYSTEM_PROMPT} Current circuit: ${circuitId ?? "none"}.` }, ...OpenRouterAdapter.toMessages(history)],
        tools: tools.map(definition => ({ type: "function", function: definition }))
      })
    })
    if (!response.ok || !response.body) {
      await response.body?.cancel()
      throw new AppError(`Chat unavailable (${response.status})`, HttpStatusEnum.BadGateway, ErrorCodeEnum.PROVIDER_ERROR)
    }
    await emit({ type: "activity", phase: ActivityEnum.Connected })
    const calls = new Map<number, TCall>()
    let buffer = "", finished = false
    const decoder = new TextDecoder()
    for await (const bytes of response.body) {
      buffer += decoder.decode(bytes, { stream: true })
      const lines = buffer.split("\n")
      buffer = lines.pop()!
      for (const line of lines) {
        if (line.startsWith(SSE_COMMENT)) {
          await emit({ type: "activity", phase: ActivityEnum.Heartbeat })
          continue
        }
        if (!line.startsWith(DATA_PREFIX)) continue
        const payload = line.slice(DATA_PREFIX.length).trim()
        if (payload === "[DONE]") continue
        const choice = OpenRouterAdapter.chunk.parse(JSON.parse(payload)).choices[0]
        if (!choice) continue
        if (choice.finish_reason === "tool_calls" || choice.finish_reason === "stop") finished = true
        const { reasoning, reasoning_details, content, tool_calls } = choice.delta
        if (reasoning || reasoning_details?.length) {
          const summary = reasoning_details?.filter(detail => detail.type === REASONING_SUMMARY).map(detail => detail.summary).join("")
          await emit({ type: "activity", phase: ActivityEnum.Reasoning, summary })
        } else if (!content && !tool_calls?.length && !choice.finish_reason) {
          await emit({ type: "activity", phase: ActivityEnum.Processing })
        }
        if (choice.delta.content) await emit({ type: "text", content: choice.delta.content })
        for (const delta of choice.delta.tool_calls ?? []) {
          const call = calls.get(delta.index) ?? { id: "", name: "", arguments: "" }
          if (delta.id) call.id = delta.id
          if (delta.function?.name) call.name += delta.function.name
          if (delta.function?.arguments) call.arguments += delta.function.arguments
          calls.set(delta.index, call)
          await emit({ type: "preparing", name: call.name, index: delta.index, input: call.arguments })
        }
      }
    }
    if (!finished) throw new AppError("Incomplete reply", HttpStatusEnum.BadGateway, ErrorCodeEnum.PROVIDER_ERROR)
    for (const call of calls.values()) {
      if (!call.id || !call.name) throw new AppError("Invalid call", HttpStatusEnum.BadGateway, ErrorCodeEnum.PROVIDER_ERROR)
      await emit({ type: "call", call })
    }
  }

  return { stream }
})()
