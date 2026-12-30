import { empty, type TEndpoint } from "../../common"
import { message, replyParams } from "../view"

export const stopReplyAction = {
  method: "post",
  path: "/circuit/:id/messages/reply/:replyId/stop",
  description: "Stop a reply",
  params: replyParams,
  body: empty,
  query: empty,
  output: message
} satisfies TEndpoint
