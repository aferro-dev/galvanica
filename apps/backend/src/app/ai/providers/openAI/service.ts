import OpenAI from "openai"
import type { ResponseInputItem } from "openai/resources/responses/responses"
import { ActivityEnum } from "@galvanica/chat/constants"
import { HttpStatusEnum, ErrorCodeEnum } from "../../../common/constants"
import { AppError } from "../../../common/error"
import { env } from "../../../initEnv"
import { SYSTEM_PROMPT } from "../../constants"
import type { IAiProvider, TCall } from "../../models"
import { OpenAIAdapter } from "./adapter"

export const OpenAIProvider = (() => {
  const client = new OpenAI({
    apiKey: env.OPEN_AI_KEY,
    baseURL: env.OPEN_AI_BASE_URL,
    timeout: env.OPEN_AI_REQUEST_TIMEOUT_MS,
    maxRetries: 0
  })

  const create = (): IAiProvider => {
    let context: ResponseInputItem[] | undefined
    let delivered = 0

    const stream: IAiProvider["stream"] = async (history, tools, circuitId, signal, emit) => {
      const current = history.at(-1)!
      const input = context ?? OpenAIAdapter.history(history)
      if (context) input.push(...current.executions.slice(delivered).map(OpenAIAdapter.result))
      delivered = current.executions.length

      const events = await client.responses.create({
        model: env.OPEN_AI_MODEL,
        instructions: `${SYSTEM_PROMPT} Current circuit: ${circuitId ?? "none"}.`,
        input,
        tools: tools.map(OpenAIAdapter.tool),
        parallel_tool_calls: false,
        stream: true,
        store: false,
        reasoning: { summary: "auto" },
        include: ["reasoning.encrypted_content"],
        max_output_tokens: env.OPEN_AI_MAX_OUTPUT_TOKENS,
        context_management: [{ type: "compaction", compact_threshold: env.OPEN_AI_COMPACT_THRESHOLD }]
      }, { signal })
      const calls = new Map<number, TCall>()
      for await (const event of events) {
        signal.throwIfAborted()
        switch (event.type) {
          case "response.created":
            await emit({ type: "activity", phase: ActivityEnum.Connected })
            break
          case "response.in_progress":
            await emit({ type: "activity", phase: ActivityEnum.Processing })
            break
          case "response.reasoning_summary_text.delta":
            await emit({ type: "activity", phase: ActivityEnum.Reasoning, summary: event.delta })
            break
          case "response.output_text.delta":
          case "response.refusal.delta":
            await emit({ type: "text", content: event.delta })
            break
          case "response.output_item.added": {
            const { item, output_index: index } = event
            if (item.type === "reasoning") await emit({ type: "activity", phase: ActivityEnum.Reasoning })
            if (item.type === "function_call") {
              calls.set(index, { id: item.call_id, name: item.name, arguments: item.arguments })
              await emit({ type: "preparing", index, name: item.name, input: item.arguments })
            }
            break
          }
          case "response.function_call_arguments.delta": {
            const call = calls.get(event.output_index)!
            call.arguments += event.delta
            await emit({ type: "preparing", index: event.output_index, name: call.name, input: call.arguments })
            break
          }
          case "response.completed":
            context = [...input]
            for (const item of event.response.output) {
              if (item.type === "compaction") context = []
              if (item.type !== "message" && item.type !== "reasoning" && item.type !== "function_call" && item.type !== "compaction") {
                throw new AppError("Unexpected response item", HttpStatusEnum.BadGateway, ErrorCodeEnum.PROVIDER_ERROR)
              }
              context.push(item)
              if (item.type === "function_call") {
                await emit({ type: "call", call: { id: item.call_id, name: item.name, arguments: item.arguments } })
              }
            }
            return
          case "response.failed":
          case "response.incomplete":
          case "error":
            throw new AppError(event.type, HttpStatusEnum.BadGateway, ErrorCodeEnum.PROVIDER_ERROR)
        }
      }
      throw new AppError("Incomplete response", HttpStatusEnum.BadGateway, ErrorCodeEnum.PROVIDER_ERROR)
    }

    return { stream }
  }

  return { create }
})()
