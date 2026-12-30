import type { z } from "zod"
import { byId } from "@galvanica/common"
import { component, circuit } from "@galvanica/circuit/view"

export const params = byId
export const body = component
export const input = body.safeExtend(params.shape)
export const output = circuit

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
