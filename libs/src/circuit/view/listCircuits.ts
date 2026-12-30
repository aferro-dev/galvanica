import { empty, Http, page, type TEndpoint } from "../../common"
import { summary } from "./schemas"

export const listCircuitsOutput = Http.list(summary)

export const listCircuitsEndpoint = {
  method: "get",
  path: "/circuit/list",
  description: "List saved circuits",
  params: empty,
  body: empty,
  query: page,
  output: listCircuitsOutput
} satisfies TEndpoint
