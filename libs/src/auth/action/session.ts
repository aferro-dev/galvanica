import { empty, type TEndpoint } from "../../common"
import { session } from "./schemas"

export const sessionAction = {
  method: "get",
  path: "/auth/session",
  description: "Read session",
  params: empty,
  body: empty,
  query: empty,
  output: session
} satisfies TEndpoint
