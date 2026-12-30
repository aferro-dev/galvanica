import { requireWritableMiddleware } from "./middlewares/requireWritableMiddleware"
import { Router } from "express"
import { readChatView, readReplyView } from "@galvanica/chat/view"
import { sendMessageAction, editMessageAction, stopReplyAction } from "@galvanica/chat/action"
import { verifySession } from "../auth/middlewares/verifySession"
import { validateAndParse } from "../common/middleware"
import {
  readChatMiddleware,
  sendMessageMiddleware,
  editMessageMiddleware,
  readReplyMiddleware,
  stopReplyMiddleware,
} from "./middlewares"

export const chatRoutes = Router()

chatRoutes.get(
  readChatView.path,
  verifySession,
  validateAndParse({ params: readChatView.params }),
  readChatMiddleware,
)

chatRoutes.post(
  sendMessageAction.path,
  verifySession,
  validateAndParse({
    params: sendMessageAction.params,
    body: sendMessageAction.body,
  }),
  sendMessageMiddleware,
)

chatRoutes.patch(
  editMessageAction.path,
  verifySession,
  validateAndParse({
    params: editMessageAction.params,
    body: editMessageAction.body,
  }),
  requireWritableMiddleware,
  editMessageMiddleware,
)

chatRoutes.get(
  readReplyView.path,
  verifySession,
  validateAndParse({ params: readReplyView.params }),
  readReplyMiddleware,
)

chatRoutes.post(
  stopReplyAction.path,
  verifySession,
  validateAndParse({ params: stopReplyAction.params }),
  stopReplyMiddleware,
)
