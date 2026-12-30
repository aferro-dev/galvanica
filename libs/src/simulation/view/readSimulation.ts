import { byId, empty, type TEndpoint } from "../../common"
import { job } from "./schemas"

export const readSimulationEndpoint = {
  method: "get",
  path: "/simulation/:id",
  description: "Check execution status",
  params: byId,
  body: empty,
  query: empty,
  output: job
} satisfies TEndpoint
