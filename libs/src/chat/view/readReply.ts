import { empty, type TEndpoint } from "../../common"
import { message, replyParams } from "./schemas"

export const readReplyView = {
  method: "get",
  path: "/circuit/:id/messages/reply/:replyId",
  description: "Read a reply or request text/event-stream",
  params: replyParams,
  body: empty,
  query: empty,
  output: message
} satisfies TEndpoint
