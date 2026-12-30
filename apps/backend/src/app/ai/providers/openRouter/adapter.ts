import { MessageRoleEnum } from "@galvanica/chat/constants"
import { INTERNAL_ERROR } from "@galvanica/common/constants"
import { z } from "zod"
import { ToolRegistry } from "../../tools/registry"
import type { TStoredMessage } from "../../models"

export const OpenRouterAdapter = (() => {
  const toMessages = (history: TStoredMessage[]) => {
    const messages: object[] = []
    for (const message of history) {
      if (message.role === MessageRoleEnum.Error) continue
      for (const call of message.executions) {
        if (!ToolRegistry.known(call.name)) continue
        messages.push({
          role: "assistant", content: null,
          tool_calls: [{ id: call.id, type: "function", function: { name: call.name, arguments: call.arguments } }]
        }, { role: "tool", tool_call_id: call.id, content: call.failed ? INTERNAL_ERROR : call.output })
      }
      if (message.content) messages.push({ role: message.role, content: message.content })
    }
    return messages
  }

  const chunk = z.object({
    choices: z.array(z.object({
      finish_reason: z.string().nullish(),
      delta: z.object({
        content: z.string().nullish(),
        reasoning: z.string().nullish(),
        reasoning_details: z.array(z.object({ type: z.string(), summary: z.string().nullish() })).nullish(),
        tool_calls: z.array(z.object({
          index: z.int().nonnegative(), id: z.string().nullish(),
          function: z.object({ name: z.string().nullish(), arguments: z.string().nullish() }).nullish()
        })).nullish()
      })
    }))
  })

  return { toMessages, chunk }
})()
