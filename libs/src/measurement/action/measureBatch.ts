import { z } from "zod"
import { empty, id, type TEndpoint } from "../../common"
import { spec, reading } from "./schemas"

export const measureBatchBody = z.strictObject({ simulationId: id, measurements: z.array(spec).min(1) })

export const measureBatchOutput = z.array(reading)

export const measureBatchEndpoint = {
  method: "post",
  path: "/measurement/batch",
  description: "Measure multiple signals",
  params: empty,
  body: measureBatchBody,
  query: empty,
  output: measureBatchOutput
} satisfies TEndpoint
