import type { z } from "zod"
import { byId } from "@galvanica/common"
import { job } from "@galvanica/simulation/view/schemas"

export const params = byId
export const input = params
export const output = job

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
