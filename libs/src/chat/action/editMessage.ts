import { byId, empty, id, type TEndpoint } from "../../common"
import { chat } from "../view"
import { editPrompt } from "./schemas"

export const editMessageAction = {
  method: "patch",
  path: "/circuit/:id/messages/:messageId",
  description: "Replace a user message, discard subsequent messages and start a new reply",
  params: byId.extend({ messageId: id }),
  body: editPrompt,
  query: empty,
  output: chat
} satisfies TEndpoint
