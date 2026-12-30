import type { z } from "zod"
import { filter } from "@galvanica/simulation/view"
import { listVerificationsOutput } from "@galvanica/verification/view/listVerifications"

export const query = filter
export const input = query.strict()
export const output = listVerificationsOutput

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
