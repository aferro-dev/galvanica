import { ErrorBoundary } from "@/components/ErrorBoundary"
import { useEffect, useState } from "react"
import { CLOCK_DIGITS, MESSAGE_TIME, PHASE_LABELS, SECOND_MS, SECONDS_PER_MINUTE } from "./constants"
import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { CircleAlert, Pencil, RefreshCw, Sparkles, Timer } from "lucide-react"
import { ActivityEnum, MessageRoleEnum, ReplyEnum } from "@galvanica/chat/constants"
import type { TMessage } from "@galvanica/chat/view"
import { ToolResult } from "@/ai/tools/components/ToolResult"
import { GalvanicaIconButton } from "@/components/galvanica"

export const ChatConnectionError = ({ reconnect }: { reconnect: () => void }) =>
  <div className="chat-error" role="alert">
    <CircleAlert size={16} aria-hidden />
    <GalvanicaIconButton icon={RefreshCw} variant="ghost" size="icon-sm" aria-label="Reconnect" onClick={reconnect} />
  </div>

const Duration = ({ durationMs, running }: { durationMs: number, running: boolean }) => {
  const [start] = useState(() => performance.now() - durationMs)
  const [elapsed, setElapsed] = useState(durationMs)
  useEffect(() => {
    if (!running) return
    const tick = window.setInterval(() => setElapsed(performance.now() - start), SECOND_MS)
    return () => window.clearInterval(tick)
  }, [running, start])
  const total = running ? Math.max(elapsed, durationMs) : durationMs
  const seconds = Math.floor(total / SECOND_MS)
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE)
  const remainder = String(seconds % SECONDS_PER_MINUTE).padStart(CLOCK_DIGITS, "0")
  return <span className="duration"><Timer size={12} aria-hidden />{minutes}:{remainder}</span>
}

const Timestamp = ({ createdAt }: Pick<TMessage, "createdAt">) => {
  const date = new Date(createdAt)
  return <time dateTime={createdAt} title={date.toLocaleString()}>{MESSAGE_TIME.format(date)}</time>
}

export const Waiting = ({ phase = ActivityEnum.Waiting }: { phase?: ActivityEnum }) =>
  <div className="chat-wait" role="status">
    <span>{PHASE_LABELS[phase]}</span>
    <span className="wait-dots" aria-hidden="true"><i /><i /><i /></span>
  </div>

export const ChatMessage = ({ item, interrupted, edit }: { item: TMessage, interrupted: boolean, edit?: () => void }) => {
  if (item.role === MessageRoleEnum.User) return <div className="outgoing">
    <div className="user">{item.content}</div>
    <div className="actions">
      {edit && <GalvanicaIconButton type="button" aria-label="Edit message" icon={Pencil} size="icon-xs" variant="ghost" onClick={edit} />}
      <ErrorBoundary><Timestamp createdAt={item.createdAt} /></ErrorBoundary>
    </div>
  </div>
  if (item.role === MessageRoleEnum.Error) return <div className="message-error">
    <CircleAlert size={16} aria-hidden />
    <span role="alert">{item.content}</span>
    <ErrorBoundary><Timestamp createdAt={item.createdAt} /></ErrorBoundary>
  </div>
  if (item.status === ReplyEnum.Failed && !item.content && !item.toolResults.length && !item.queued?.length) return null
  const pending = !interrupted && item.status === ReplyEnum.Running
  const working = item.toolResults.some(tool => tool.status === ReplyEnum.Running)
  if (interrupted && !item.content && !item.toolResults.length && !item.queued?.length) return null
  return <div className="assistant">
    <Sparkles aria-hidden="true" size={16} />
    <div className="assistant-body">
      <div className="message-meta">
        <ErrorBoundary><Timestamp createdAt={item.createdAt} /></ErrorBoundary>
        {item.durationMs !== null && <ErrorBoundary><Duration key={item.createdAt} durationMs={item.durationMs} running={pending} /></ErrorBoundary>}
      </div>
      {pending && item.activity?.summary && <p className="activity-summary">{item.activity.summary}</p>}
      {item.toolResults.map(tool =>
        interrupted && tool.status === ReplyEnum.Running ? null : <ErrorBoundary key={tool.id} resetKey={tool.status}><ToolResult tool={tool} /></ErrorBoundary>)}
      {item.content && <div className="answer">
        <ErrorBoundary resetKey={item.status}><Markdown remarkPlugins={[remarkGfm]} disallowedElements={["img"]}>{item.content}</Markdown></ErrorBoundary>
      </div>}
      {pending && !working && (item.activity?.phase === ActivityEnum.Writing ? <span className="chat-cursor" aria-label="Writing" /> : <ErrorBoundary><Waiting phase={item.activity?.phase} /></ErrorBoundary>)}
      {item.status === ReplyEnum.Stopped && <p>Stopped</p>}
    </div>
  </div>
}
