import { Ban, Clock3 } from "lucide-react"
import type { TMessage } from "@galvanica/chat/view"

type TProps = {
  entries: NonNullable<TMessage["queued"]>
  cancelled?: boolean
}

export const MessageQueue = ({ entries, cancelled = false }: TProps) => {
  const Icon = cancelled ? Ban : Clock3
  return <ol className="message-queue" data-cancelled={cancelled} aria-live="polite">
    {entries.map(entry => <li className="queued-message" key={entry.id}>
      <Icon aria-hidden size={14} />
      <span>{entry.content}</span>
    </li>)}
  </ol>
}
