import { ErrorLog } from "../../common/errorContext"
import { editMessageAction } from "@galvanica/chat/action"
import type { THandler } from "../../common/middleware"
import { ChatService } from "../service"

export const editMessageMiddleware: THandler<typeof editMessageAction> = async (req, res, next) => {
  try {
    const { params, body } = res.locals.input
    const owner = res.locals.user._id
    const result = await ChatService.edit(owner, params.id, params.messageId, body, req)
    res.json(editMessageAction.output.parse(result))
  } catch (error) {
    console.error("Failed to edit the chat message", ErrorLog.errorContext(req, error))
    next(error)
  }
}
