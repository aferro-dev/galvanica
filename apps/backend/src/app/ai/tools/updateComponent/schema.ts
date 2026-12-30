import type { z } from "zod"
import { updateComponentEndpoint } from "@galvanica/circuit/action/updateComponent"

export const params = updateComponentEndpoint.params
export const body = updateComponentEndpoint.body
export const input = params.extend(body.shape)
export const output = updateComponentEndpoint.output

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
