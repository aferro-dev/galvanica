import { byId, empty, type TEndpoint } from "../../common"
import { job } from "../view"

export const cancelSimulationEndpoint = {
  method: "post",
  path: "/simulation/:id/cancel",
  description: "Cancel a running analysis",
  params: byId,
  body: empty,
  query: empty,
  output: job
} satisfies TEndpoint
