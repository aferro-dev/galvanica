import type { z } from "zod"
import { params } from "@galvanica/schematic/view/schemas"
import { exportSvgOutput } from "@galvanica/schematic/view/exportSvg"

export { params }
export const input = params
export const output = exportSvgOutput

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
