import { layout } from "./layout"
import { z } from "zod"
import { id } from "../../common"

export const params = z.strictObject({ circuitId: id })
export const storedSchematic = z.object({
  svg: z.string(), circuitId: id.optional(),
  placements: layout.shape.placements.optional(),
  pins: z.array(z.object({ x: z.number(), y: z.number(), component: z.string(), terminal: z.string() })).optional()
})
