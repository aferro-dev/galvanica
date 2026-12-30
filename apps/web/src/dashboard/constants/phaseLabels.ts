import { ActivityEnum } from "@galvanica/chat/constants"

export const PHASE_LABELS = {
  [ActivityEnum.Waiting]: "Waiting for a response",
  [ActivityEnum.Connected]: "Waiting for a response",
  [ActivityEnum.Heartbeat]: "Waiting for a response",
  [ActivityEnum.Processing]: "Processing request",
  [ActivityEnum.Reasoning]: "Thinking",
  [ActivityEnum.Preparing]: "Preparing",
  [ActivityEnum.Executing]: "Running",
  [ActivityEnum.Writing]: "Writing"
}
