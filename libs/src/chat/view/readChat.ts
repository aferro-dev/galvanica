import { byId, empty, type TEndpoint } from "../../common"
import { chat } from "./schemas"

export const readChatView = {
  method: "get",
  path: "/circuit/:id/messages",
  description: "Read conversation",
  params: byId,
  body: empty,
  query: empty,
  output: chat
} satisfies TEndpoint
