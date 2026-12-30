import { empty, type TEndpoint } from "../../common"
import { optimization, search } from "../view"

export const sweepParameterEndpoint = {
  method: "post",
  path: "/optimization/sweep",
  description: "Linearly sample one parameter",
  params: empty,
  body: search,
  query: empty,
  output: optimization
} satisfies TEndpoint
