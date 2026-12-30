import type { z } from "zod"
import { params } from "@galvanica/schematic/view/schemas"
import { exportFalstadOutput } from "@galvanica/schematic/view/exportFalstad"

export { params }
export const input = params
export const output = exportFalstadOutput

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
