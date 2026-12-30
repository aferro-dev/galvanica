import type { z } from "zod"
import { byId } from "@galvanica/common"
import { report } from "@galvanica/verification/view/schemas"

export const params = byId
export const input = params
export const output = report

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
