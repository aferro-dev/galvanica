import type { z } from "zod"
import { search, optimization } from "@galvanica/optimization/view"

export const body = search
export const input = body
export const output = optimization

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
