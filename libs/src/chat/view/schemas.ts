import { z } from "zod"
import { byId, id } from "../../common"
import { ActivityEnum, MessageRoleEnum, ReplyEnum } from "../constants"

export const toolResult = z.object({
  id: z.string(), name: z.string(), title: z.string(), status: z.nativeEnum(ReplyEnum),
  phase: z.union([z.literal(ActivityEnum.Preparing), z.literal(ActivityEnum.Executing)]).optional(),
  input: z.record(z.string(), z.json()).nullable(), output: z.json(), image: z.string().optional(), summary: z.string()
})
export type TToolResult = z.infer<typeof toolResult>

export const activity = z.object({
  phase: z.nativeEnum(ActivityEnum), summary: z.string()
})
export type TActivity = z.infer<typeof activity>

const queuedMessage = z.object({ id, content: z.string(), createdAt: z.iso.datetime() })

export const message = z.object({
  queued: z.array(queuedMessage).optional(),
  createdAt: z.iso.datetime(), durationMs: z.int().nonnegative().nullable(),
  activity: activity.optional(),
  toolResults: z.array(toolResult),
  id, role: z.nativeEnum(MessageRoleEnum), content: z.string(), status: z.nativeEnum(ReplyEnum), circuitId: id.nullable()
})
export const chat = z.object({ circuitId: id, messages: z.array(message) })
export const replyParams = byId.extend({ replyId: id })
export type TMessage = z.infer<typeof message>
export type TChat = z.infer<typeof chat>
