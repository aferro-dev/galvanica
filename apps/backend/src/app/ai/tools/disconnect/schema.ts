import type { z } from "zod"
import { disconnectParams } from "@galvanica/circuit/action/disconnect"
import { circuit } from "@galvanica/circuit/view"

export const params = disconnectParams
export const input = params
export const output = circuit

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
