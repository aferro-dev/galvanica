import { ROTATIONS } from "../constants"
import { z } from "zod"

export const reference = z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/)
export const placement = z.strictObject({
  reference, x: z.int(), y: z.int(), rotation: z.literal(ROTATIONS)
})
export const layout = z.strictObject({
  placements: z.array(placement)
})
export type TPlacement = z.output<typeof placement>
export type TLayout = z.output<typeof layout>
