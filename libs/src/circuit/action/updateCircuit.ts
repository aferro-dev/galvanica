import { byId, empty, type TEndpoint } from "../../common"
import { circuit, graph } from "../view"

export const updateCircuitEndpoint = {
  method: "put",
  path: "/circuit/:id",
  description: "Replace a complete graph",
  params: byId,
  body: graph,
  query: empty,
  output: circuit
} satisfies TEndpoint
