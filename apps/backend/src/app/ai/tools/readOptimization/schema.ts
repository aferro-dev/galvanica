import type { z } from "zod"
import { byId } from "@galvanica/common"
import { optimization } from "@galvanica/optimization/view/schemas"

export const params = byId
export const input = params
export const output = optimization

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
