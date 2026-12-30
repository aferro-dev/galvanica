import { z } from "zod"
import { MetricEnum } from "../constants"

export const metric = z.nativeEnum(MetricEnum)
export const spec = z.strictObject({
  metric, signal: z.string().min(1), reference: z.string().optional(),
  start: z.number().optional(), stop: z.number().optional(), at: z.number().optional(),
  lower: z.number().optional(), upper: z.number().optional()
})
export const target = spec.extend({ value: z.number(), tolerance: z.number().nonnegative() })
export const reading = z.object({ metric, signal: z.string(), value: z.number(), unit: z.string(), start: z.number(), stop: z.number() })
export type TSpec = z.infer<typeof spec>
export type TReading = z.infer<typeof reading>
