import type { z } from "zod"
import { byId } from "@galvanica/common"
import { organizeCircuitBody } from "@galvanica/circuit/action/organizeCircuit"
import { libraryItem } from "@galvanica/circuit/view"

export const params = byId
export const body = organizeCircuitBody
export const input = params.extend(body.shape)
export const output = libraryItem

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
