import { z } from "zod"
import { empty, type TEndpoint } from "../../common"
import { metric } from "../action"

export const listMeasurementsOutput = z.array(metric)

export const listMeasurementsEndpoint = {
  method: "get",
  path: "/measurement/list",
  description: "List available metrics",
  params: empty,
  body: empty,
  query: empty,
  output: listMeasurementsOutput
} satisfies TEndpoint
