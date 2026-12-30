import type { z } from "zod"
import { request, job } from "@galvanica/simulation/view"

export const body = request
export const input = body
export const output = job

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
