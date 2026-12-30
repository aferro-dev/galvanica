import { ErrorLog } from "../../common/errorContext"
import { stopReplyAction } from "@galvanica/chat/action"
import type { THandler } from "../../common/middleware"
import { ChatService } from "../service"

export const stopReplyMiddleware: THandler<typeof stopReplyAction> = async (req, res, next) => {
  try {
    const { params } = res.locals.input
    const owner = res.locals.user._id
    const result = await ChatService.readReply(owner, params.id, params.replyId, req, res, true)
    res.json(stopReplyAction.output.parse(result))
  } catch (error) {
    console.error("Failed to stop the chat reply", ErrorLog.errorContext(req, error))
    next(error)
  }
}
