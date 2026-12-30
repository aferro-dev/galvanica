import { byId, empty, type TEndpoint } from "../../common"
import { circuit } from "./schemas"

export const readCircuitEndpoint = {
  method: "get",
  path: "/circuit/:id",
  description: "Read graph",
  params: byId,
  body: empty,
  query: empty,
  output: circuit
} satisfies TEndpoint
