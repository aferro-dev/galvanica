import { ErrorLog } from "../../common/errorContext"
import { sendMessageAction } from "@galvanica/chat/action"
import type { THandler } from "../../common/middleware"
import { ChatService } from "../service"

export const sendMessageMiddleware: THandler<typeof sendMessageAction> = async (req, res, next) => {
  try {
    const { params, body } = res.locals.input
    const owner = res.locals.user._id
    const result = await ChatService.send(owner, params.id, body, req)
    res.json(sendMessageAction.output.parse(result))
  } catch (error) {
    console.error("Failed to send the chat message", ErrorLog.errorContext(req, error))
    next(error)
  }
}
