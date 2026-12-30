import { byId, empty, type TEndpoint } from "../../common"
import { message } from "../view"
import { sendPrompt } from "./schemas"

export const sendMessageAction = {
  method: "post",
  path: "/circuit/:id/messages",
  description: "Send a message",
  params: byId,
  body: sendPrompt,
  query: empty,
  output: message
} satisfies TEndpoint
