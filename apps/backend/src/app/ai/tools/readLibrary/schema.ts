import type { z } from "zod"
import { empty } from "@galvanica/common"
import { library } from "@galvanica/circuit/view/schemas"

export const input = empty
export const output = library

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
