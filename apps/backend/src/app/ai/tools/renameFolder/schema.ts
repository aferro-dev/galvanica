import type { z } from "zod"
import { renameFolderBody } from "@galvanica/circuit/action/renameFolder"
import { folder } from "@galvanica/circuit/view"

export const body = renameFolderBody
export const input = body
export const output = folder

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
