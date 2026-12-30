import { useCallback, useEffect, useRef, useState } from "react"
import { stopReplyAction } from "@galvanica/chat/action"
import { ReplyEnum } from "@galvanica/chat/constants"
import { readChatView, type TChat, type TMessage } from "@galvanica/chat/view"
import { ApiClient } from "@galvanica/common/hooks"
import { client } from "@/providers/ApiProvider"

export const useAgentStop = (circuitId: string | null, replyId: string | null, disconnected: (id: string) => void) => {
  const [starting, setStarting] = useState(false)
  const [stopping, setStopping] = useState(false)
  const requested = useRef(false)
  const begin = () => {
    requested.current = false
    setStarting(true)
  }
  const end = () => {
    setStarting(false)
    setStopping(false)
  }
  const stopReply = useCallback(async (id: string, replyId: string) => {
    setStopping(true)
    try {
      const result = await ApiClient.call(stopReplyAction, { params: { id, replyId }, body: {}, query: {} })
      const key = [readChatView.path, { params: { id }, body: {}, query: {} }]
      await client.cancelQueries({ queryKey: key })
      client.setQueryData<TChat>(key, chat => chat && ({
        ...chat, messages: chat.messages.map(item => item.id === replyId ? result : item)
      }))
      await client.invalidateQueries()
    } catch {
      disconnected(replyId)
    } finally {
      setStopping(false)
    }
  }, [disconnected])
  const stop = useCallback(() => {
    if (stopping) return
    if (circuitId && replyId) void stopReply(circuitId, replyId)
    else if (starting) {
      requested.current = true
      setStopping(true)
    }
  }, [circuitId, replyId, starting, stopping, stopReply])
  const afterStart = async (id: string, reply: TMessage) => {
    if (requested.current && reply.status === ReplyEnum.Running) await stopReply(id, reply.id)
  }
  const active = !!replyId || starting
  useEffect(() => {
    if (!active) return
    const keyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.repeat && !event.defaultPrevented) stop()
    }
    window.addEventListener("keydown", keyDown)
    return () => window.removeEventListener("keydown", keyDown)
  }, [active, stop])
  return { active, stopping, stop, begin, end, requested, afterStart }
}
