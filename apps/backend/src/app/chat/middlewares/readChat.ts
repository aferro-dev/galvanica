import { ErrorLog } from "../../common/errorContext"
import { ChatService } from "../service"
import { readChatView } from "@galvanica/chat/view"
import type { THandler } from "../../common/middleware"


export const readChatMiddleware: THandler<typeof readChatView> = async (req, res, next) => {
  try {
    const { params } = res.locals.input
    const owner = res.locals.user._id
    const result = await ChatService.read(owner, params.id)
    res.json(readChatView.output.parse(result))
  } catch (error) {
    console.error("Failed to read chat", ErrorLog.errorContext(req, error))
    next(error)
  }
}
