import { byId, empty, type TEndpoint } from "../../common"
import { circuit } from "../../circuit/view"

export const applyOptimizationEndpoint = {
  method: "post",
  path: "/optimization/:id/apply",
  description: "Apply the best sample to the circuit",
  params: byId,
  body: empty,
  query: empty,
  output: circuit
} satisfies TEndpoint
