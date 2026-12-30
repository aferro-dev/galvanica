import type { z } from "zod"
import { removeComponentParams } from "@galvanica/circuit/action/removeComponent"
import { circuit } from "@galvanica/circuit/view"

export const params = removeComponentParams
export const input = params
export const output = circuit

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
