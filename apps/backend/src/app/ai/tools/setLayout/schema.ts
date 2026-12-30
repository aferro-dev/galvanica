import type { z } from "zod"
import { setLayoutParams } from "@galvanica/schematic/action/setLayout"
import { layout } from "@galvanica/schematic/view/layout"
import { circuit } from "@galvanica/circuit/view"

export const params = setLayoutParams
export const body = layout
export const input = params.extend(body.shape)
export const output = circuit

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
