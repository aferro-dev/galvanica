import type { z } from "zod"
import { byId, ok } from "@galvanica/common"

export const params = byId
export const input = params
export const output = ok

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
