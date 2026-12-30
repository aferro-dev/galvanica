import type { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolExecution } from "@galvanica/ai/tools/models"
import type { ActivityEnum } from "@galvanica/chat/constants"
import type { TMessage } from "@galvanica/chat/view"

export type TStoredMessage = Omit<TMessage, "toolResults" | "activity" | "createdAt" | "durationMs"> & { createdAt?: string, durationMs?: number, executions: TToolExecution[] }
export type TToolDefinition = { name: ToolNameEnum, description: string, parameters: Record<string, unknown> }
export type TCall = Pick<TToolExecution, "id" | "name" | "arguments">
export type TEvent =
  | { type: "activity", phase: ActivityEnum, summary?: string }
  | { type: "preparing", name: string, index: number, input: string }
  | { type: "text", content: string }
  | { type: "call", call: TCall }
export interface IAiProvider {
  stream: (messages: TStoredMessage[], tools: TToolDefinition[], circuitId: string | null, signal: AbortSignal, emit: (event: TEvent) => Promise<void>) => Promise<void>
}
