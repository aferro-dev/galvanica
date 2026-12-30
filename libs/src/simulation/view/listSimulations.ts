import { empty, Http, type TEndpoint } from "../../common"
import { filter, job } from "./schemas"

export const listSimulationsOutput = Http.list(job)

export const listSimulationsEndpoint = {
  method: "get",
  path: "/simulation/list",
  description: "List simulations, newest first",
  params: empty,
  body: empty,
  query: filter,
  output: listSimulationsOutput
} satisfies TEndpoint
