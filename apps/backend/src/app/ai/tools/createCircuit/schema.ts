import type { z } from "zod"
import { createCircuitBody } from "@galvanica/circuit/action/createCircuit"
import { circuit } from "@galvanica/circuit/view"

export const body = createCircuitBody
export const input = body
export const output = circuit

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
