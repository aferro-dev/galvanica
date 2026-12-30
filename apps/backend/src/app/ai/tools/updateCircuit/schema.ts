import type { z } from "zod"
import { byId } from "@galvanica/common"
import { graph, circuit } from "@galvanica/circuit/view"

export const params = byId
export const body = graph
export const input = params.extend(body.shape)
export const output = circuit

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
