import { z } from "zod"
import { reference } from "../../circuit/view"
import { job, request } from "../../simulation/view"
import { target } from "../../measurement/action"

const parameter = z.strictObject({ component: reference, parameter: reference, minimum: z.number(), maximum: z.number() })
export const search = request.extend({
  parameters: z.array(parameter).min(1), target, iterations: z.int().min(3)
})
export const sample = z.object({ values: z.array(z.number()), measured: z.number().nullable(), deviation: z.number().nullable() })
export const optimization = job.extend(search.shape).extend({
  samples: z.array(sample), best: sample.nullable(), satisfied: z.boolean()
})
export type TOptimization = z.infer<typeof optimization>
