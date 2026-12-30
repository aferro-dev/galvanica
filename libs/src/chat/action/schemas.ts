import { z } from "zod"
import { id } from "../../common"

export const prompt = z.strictObject({ content: z.string().trim().min(1) })
export const sendPrompt = prompt.extend({ replyId: id.optional() })
export type TSendPrompt = z.output<typeof sendPrompt>
export const editPrompt = prompt.pick({ content: true }).extend({ lastMessageId: id })
export type TEditPrompt = z.output<typeof editPrompt>
export type TPrompt = z.output<typeof prompt>
