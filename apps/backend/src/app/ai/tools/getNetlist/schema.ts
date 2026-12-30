import type { z } from "zod"
import { byId } from "@galvanica/common"
import { getNetlistOutput } from "@galvanica/circuit/view/getNetlist"

export const params = byId
export const input = params
export const output = getNetlistOutput

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
