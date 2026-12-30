import type { z } from "zod"
import { byId } from "@galvanica/common"
import { validateCircuitOutput } from "@galvanica/circuit/action/validateCircuit"

export const params = byId
export const input = params
export const output = validateCircuitOutput

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
