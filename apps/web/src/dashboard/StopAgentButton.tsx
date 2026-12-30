import { Square } from "lucide-react"
import { GalvanicaIconButton } from "@/components/galvanica"
import type { useAgentStop } from "./useAgentStop"

export const StopAgentButton = ({ agent }: { agent: ReturnType<typeof useAgentStop> }) =>
  <GalvanicaIconButton type="button" aria-label="Stop" color="destructive" icon={Square}
    disabled={agent.stopping} onClick={agent.stop} />
