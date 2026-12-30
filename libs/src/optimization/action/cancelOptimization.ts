import { byId, empty, type TEndpoint } from "../../common"
import { optimization } from "../view"

export const cancelOptimizationEndpoint = {
  method: "post",
  path: "/optimization/:id/cancel",
  description: "Stop a parameter search",
  params: byId,
  body: empty,
  query: empty,
  output: optimization
} satisfies TEndpoint
