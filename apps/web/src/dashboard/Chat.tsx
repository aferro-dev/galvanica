import { MessageQueue } from "./MessageQueue"
import { StopAgentButton } from "./StopAgentButton"
import { useAgentStop } from "./useAgentStop"
import { ErrorBoundary } from "@/components/ErrorBoundary"
import { EditMessage } from "./EditMessage"
import { Brand } from "./Brand"
import { ChatConnectionError, ChatMessage, Waiting } from "./ChatMessage"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowUp } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { createCircuitEndpoint } from "@galvanica/circuit/action"
import { readLibraryEndpoint, readCircuitEndpoint } from "@galvanica/circuit/view"
import { sendMessageAction, editMessageAction, prompt, type TEditPrompt } from "@galvanica/chat/action"
import { readChatView, readReplyView, message, type TMessage } from "@galvanica/chat/view"
import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import { ReplyEnum } from "@galvanica/chat/constants"
import { INTERNAL_ERROR } from "@galvanica/common/constants"
import { Http } from "@galvanica/common"
import { ApiClient, useView } from "@galvanica/common/hooks"
import { GalvanicaIconButton, GalvanicaTextarea } from "@/components/galvanica"
import { client } from "@/providers/ApiProvider"

export const Chat = ({ circuitId, enabled, active, onStarting, onExecuting }: { onExecuting: (id: string | null) => void, circuitId: string | null, enabled: boolean, active: boolean, onStarting: (value: boolean) => void }) => {
  const navigate = useNavigate()
  const [editing, setEditing] = useState<string | null>(null)
  const [pending, setPending] = useState<{ circuitId: string, replyId: string } | null>(null)
  const [live, setLive] = useState<TMessage | null>(null)
  const [disconnected, setDisconnected] = useState<string | null>(null)
  const transcript = useRef<HTMLDivElement>(null)
  const follow = useRef(true)
  const createdCircuit = useRef<string | null>(null)
  const chat = useView(readChatView, { params: { id: circuitId! }, body: {}, query: {} }, !!circuitId)
  const form = useForm({ resolver: zodResolver(prompt), defaultValues: { content: "" } })
  const draft = useWatch({ control: form.control, name: "content" })
  const last = chat.data?.messages.at(-1)
  const replyId = pending?.circuitId === circuitId && pending.replyId !== last?.id
    ? pending.replyId : last?.status === ReplyEnum.Running ? last.id : null
  const agent = useAgentStop(circuitId, replyId, setDisconnected)
  const interrupted = !!replyId && (disconnected === replyId || chat.isError)
  const current = !interrupted && live?.id === replyId ? live : last
  const queue = current?.status === ReplyEnum.Running ? current.queued : undefined
  const executing = agent.active
  useLayoutEffect(() => {
    onExecuting(executing ? circuitId : null)
    return () => onExecuting(null)
  }, [executing, circuitId, onExecuting])
  useLayoutEffect(() => {
    follow.current = true
    setEditing(null)
    setDisconnected(null)
    if (createdCircuit.current !== circuitId) form.reset({ content: "" })
    createdCircuit.current = null
  }, [circuitId])
  useEffect(() => {
    if (!active && enabled) form.setFocus("content")
  }, [active, enabled, form])
  useEffect(() => {
    const panel = transcript.current
    if (panel && follow.current) panel.scrollTop = panel.scrollHeight
  }, [live, chat.data, form.formState.isSubmitting])
  useEffect(() => {
    if (!circuitId || !replyId || interrupted) return
    const completed = new Set<string>()
    let segment = last?.id === replyId ? last.createdAt : undefined
    let queued = false
    const source = new EventSource("/api/v1" + Http.addParams(readReplyView.path, { id: circuitId, replyId }))
    const disconnect = () => {
      source.close()
      setDisconnected(replyId)
    }
    source.onmessage = event => {
      let current: TMessage
      try {
        current = message.parse(JSON.parse(event.data))
      } catch {
        disconnect()
        return
      }
      if ((segment && segment !== current.createdAt) || (queued && !current.queued?.length)) {
        completed.clear()
        void client.invalidateQueries({ queryKey: [readChatView.path, { params: { id: circuitId } }] })
      }
      segment = current.createdAt
      queued = !!current.queued?.length
      setLive(current)
      if (current.status === ReplyEnum.Running) {
        for (const tool of current.toolResults) {
          if (tool.status !== ReplyEnum.Completed || completed.has(tool.id)) continue
          completed.add(tool.id)
          void client.invalidateQueries({ queryKey: [readCircuitEndpoint.path] })
          if (tool.name === ToolNameEnum.EditCircuit) void client.invalidateQueries({ queryKey: [readLibraryEndpoint.path] })
        }
        return
      }
      source.close()
      setPending(null)
      void client.invalidateQueries()
    }
    source.onerror = disconnect
    return () => source.close()
  }, [circuitId, replyId, interrupted])

  const reconnect = async () => {
    const result = await chat.refetch()
    if (result.isSuccess) {
      setLive(null)
      setPending(null)
      setDisconnected(null)
    }
  }

  const edit = async (id: string, messageId: string, body: TEditPrompt) => {
    agent.begin()
    try {
      const updated = await ApiClient.call(editMessageAction, { params: { id, messageId }, body, query: {} })
      const key = [readChatView.path, { params: { id }, body: {}, query: {} }]
      await client.cancelQueries({ queryKey: key })
      client.setQueryData(key, updated)
      await agent.afterStart(id, updated.messages.at(-1)!)
      if (window.history.state?.usr?.circuit !== id) return
      follow.current = true
      setEditing(null)
      setLive(null)
      setPending(null)
      setDisconnected(null)
    } finally {
      agent.end()
    }
  }

  const submit = form.handleSubmit(async body => {
    if (editing || chat.isError || agent.stopping || (agent.active && !replyId)) return
    follow.current = true
    form.setValue("content", "")
    if (circuitId && replyId) {
      try {
        await ApiClient.call(sendMessageAction, { params: { id: circuitId }, body: { ...body, replyId }, query: {} })
        await client.invalidateQueries({ queryKey: [readChatView.path, { params: { id: circuitId } }] })
      } catch {
        if (!form.getValues("content")) form.setValue("content", body.content)
        form.setError("root.send", { message: INTERNAL_ERROR })
      }
      return
    }
    agent.begin()
    onStarting(true)
    try {
      const id = circuitId ?? (await ApiClient.call(createCircuitEndpoint, {
        body: {}, params: {}, query: {}
      })).id
      if (!circuitId) {
        createdCircuit.current = id
        void navigate("/", { state: { circuit: id } })
        void client.invalidateQueries({ queryKey: [readLibraryEndpoint.path] })
      }
      if (agent.requested.current) return
      const reply = await ApiClient.call(sendMessageAction, { params: { id }, body, query: {} })
      setPending(reply.status === ReplyEnum.Running ? { circuitId: id, replyId: reply.id } : null)
      await agent.afterStart(id, reply)
      void client.invalidateQueries({ queryKey: [readChatView.path] })
    } catch {
      if (!form.getValues("content")) form.setValue("content", body.content)
      form.setError("root.send", { message: INTERNAL_ERROR })
    } finally {
      agent.end()
      onStarting(false)
    }
  })
  return <>
    {agent.active && <div className="board-stop"><StopAgentButton agent={agent} /></div>}
    <section className="conversation">
      {!active && <ErrorBoundary><Brand /></ErrorBoundary>}
      <ErrorBoundary resetKey={circuitId} className="messages"><div className="messages" ref={transcript} onScroll={event => {
        const panel = event.currentTarget
        follow.current = panel.scrollHeight - panel.clientHeight - panel.scrollTop < 48
      }}>
        {chat.data?.messages.map(item => <ErrorBoundary key={item.id} resetKey={item.status}>
          {editing === item.id && circuitId && last && !replyId
            ? <EditMessage initial={{ content: item.content, lastMessageId: last.id }}
                cancel={() => setEditing(null)} save={body => edit(circuitId, item.id, body)} />
            : <ChatMessage interrupted={interrupted && item.id === replyId}
                edit={enabled && !editing && !replyId && !chat.isError && !form.formState.isSubmitting
                  ? () => { follow.current = false; setEditing(item.id) } : undefined}
                item={!interrupted && item.id === live?.id && item.status === ReplyEnum.Running ? live : item} />}
          {item.status !== ReplyEnum.Running && item.queued && item.queued.length > 0 && <MessageQueue entries={item.queued} cancelled />}
        </ErrorBoundary>)}
        {live && live.id === replyId && last?.id !== replyId && <ErrorBoundary key={live.id}><ChatMessage item={live} interrupted={interrupted} /></ErrorBoundary>}
        {!form.formState.errors.root?.send && !interrupted && !chat.isError && live?.id !== replyId && last?.status !== ReplyEnum.Running &&
          (replyId || (form.formState.isSubmitting && !pending)) && <ErrorBoundary><Waiting /></ErrorBoundary>}
      </div></ErrorBoundary>
      {(interrupted || chat.isError) && <ChatConnectionError reconnect={reconnect} />}
      {form.formState.errors.root?.send && <div className="chat-error" role="alert">{form.formState.errors.root.send.message}</div>}
      <ErrorBoundary resetKey={circuitId}>
        <form className="composer" onSubmit={submit}>
          {queue && queue.length > 0 && <MessageQueue entries={queue} />}
          <div className="composer-input">
            <GalvanicaTextarea disabled={!enabled || !!editing} aria-label="Message" placeholder="Message" required rows={2} {...form.register("content")}
              onKeyDown={event => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  if (!agent.stopping && !form.formState.isSubmitting) event.currentTarget.form?.requestSubmit()
                }
              }} />
            {agent.active && <StopAgentButton agent={agent} />}
            {(!agent.active || draft.trim()) && <GalvanicaIconButton key="send" type="submit" color="primary" icon={ArrowUp}
              disabled={!enabled || !!editing || agent.stopping || chat.isError || form.formState.isSubmitting} aria-label="Send" />}
          </div>
        </form>
      </ErrorBoundary>
    </section>
  </>
}
