import type { z } from "zod"
import { measureBatchBody, measureBatchOutput } from "@galvanica/measurement/action/measureBatch"

export const body = measureBatchBody
export const input = body
export const output = measureBatchOutput

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
