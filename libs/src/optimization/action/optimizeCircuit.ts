import { empty, type TEndpoint } from "../../common"
import { optimization, search } from "../view"

export const optimizeCircuitEndpoint = {
  method: "post",
  path: "/optimization",
  description: "Search bounded parameter ranges for one measured target",
  params: empty,
  body: search,
  query: empty,
  output: optimization
} satisfies TEndpoint
