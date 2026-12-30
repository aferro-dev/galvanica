import type { z } from "zod"
import { empty } from "@galvanica/common"
import { listMeasurementsOutput } from "@galvanica/measurement/view/listMeasurements"

export const input = empty
export const output = listMeasurementsOutput

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
