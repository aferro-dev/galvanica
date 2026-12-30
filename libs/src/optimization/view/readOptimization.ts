import { byId, empty, type TEndpoint } from "../../common"
import { optimization } from "./schemas"

export const readOptimizationEndpoint = {
  method: "get",
  path: "/optimization/:id",
  description: "Read search results in parameter order",
  params: byId,
  body: empty,
  query: empty,
  output: optimization
} satisfies TEndpoint
