import type { z } from "zod"
import { verifyCircuitBody } from "@galvanica/verification/action/verifyCircuit"
import { report } from "@galvanica/verification/view"

export const body = verifyCircuitBody
export const input = body
export const output = report

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
