import { ErrorLog } from "../../common/errorContext"
import { readReplyView } from "@galvanica/chat/view"
import type { THandler } from "../../common/middleware"
import { ChatService } from "../service"

export const readReplyMiddleware: THandler<typeof readReplyView> = async (req, res, next) => {
  try {
    const { params } = res.locals.input
    const owner = res.locals.user._id
    const result = await ChatService.readReply(owner, params.id, params.replyId, req, res)
    if (res.headersSent) return
    res.json(readReplyView.output.parse(result))
  } catch (error) {
    console.error("Failed to read the chat reply stream", ErrorLog.errorContext(req, error))
    next(error)
  }
}
