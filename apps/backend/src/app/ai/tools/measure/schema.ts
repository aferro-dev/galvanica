import type { z } from "zod"
import { measureBody } from "@galvanica/measurement/action/measure"
import { reading } from "@galvanica/measurement/action/schemas"

export const body = measureBody
export const input = body
export const output = reading

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
