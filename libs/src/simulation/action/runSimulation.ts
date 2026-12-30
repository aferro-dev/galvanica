import { empty, type TEndpoint } from "../../common"
import { job, request } from "../view"

export const runSimulationEndpoint = {
  method: "post",
  path: "/simulation",
  description: "Run an analysis of the circuit.",
  params: empty,
  body: request,
  query: empty,
  output: job
} satisfies TEndpoint
