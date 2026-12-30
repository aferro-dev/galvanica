import type { z } from "zod"
import { byId } from "@galvanica/common"
import { connectBody } from "@galvanica/circuit/action/connect"
import { circuit } from "@galvanica/circuit/view"

export const params = byId
export const body = connectBody
export const input = params.extend(body.shape)
export const output = circuit

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
