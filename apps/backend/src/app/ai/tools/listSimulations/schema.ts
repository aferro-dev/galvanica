import type { z } from "zod"
import { filter } from "@galvanica/simulation/view/schemas"
import { listSimulationsOutput } from "@galvanica/simulation/view/listSimulations"

export const query = filter
export const input = query.strict()
export const output = listSimulationsOutput

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
