import type { z } from "zod"
import { params } from "@galvanica/schematic/view/schemas"
import { readSchematicOutput } from "@galvanica/schematic/view/readSchematic"

export { params }
export const input = params
export const output = readSchematicOutput

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
