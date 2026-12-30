import type { z } from "zod"
import { byId } from "@galvanica/common"
import { listSignalsOutput } from "@galvanica/simulation/view/listSignals"

export const params = byId
export const input = params
export const output = listSignalsOutput

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
