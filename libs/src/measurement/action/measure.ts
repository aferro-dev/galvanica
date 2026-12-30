import { empty, id, type TEndpoint } from "../../common"
import { spec, reading } from "./schemas"

export const measureBody = spec.extend({ simulationId: id })

export const measureEndpoint = {
  method: "post",
  path: "/measurement",
  description: "Measure a signal. Reference is input for AC ratios, current for power. Supply lower/upper rails for clipping. at selects nearest sample.",
  params: empty,
  body: measureBody,
  query: empty,
  output: reading
} satisfies TEndpoint
