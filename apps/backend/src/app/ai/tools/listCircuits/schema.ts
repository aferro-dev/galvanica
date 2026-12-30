import type { z } from "zod"
import { page } from "@galvanica/common"
import { listCircuitsOutput } from "@galvanica/circuit/view/listCircuits"

export const query = page
export const input = query.strict()
export const output = listCircuitsOutput

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
