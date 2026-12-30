import { empty, Http, type TEndpoint } from "../../common"
import { filter } from "../../simulation/view"
import { report } from "./schemas"

export const listVerificationsOutput = Http.list(report)

export const listVerificationsEndpoint = {
  method: "get",
  path: "/verification/list",
  description: "List simulation checks",
  params: empty,
  body: empty,
  query: filter,
  output: listVerificationsOutput
} satisfies TEndpoint
