import { z } from "zod"
import { id } from "../../common"
import { reading, target } from "../../measurement/action"
import { VerdictEnum } from "../constants"

export const status = z.nativeEnum(VerdictEnum)
export const report = z.object({
  id, simulationId: id, circuitId: id, status, createdAt: z.iso.datetime(),
  checks: z.array(z.object({ target, reading: reading.nullable(), deviation: z.number().nullable(), status }))
})
export type TReport = z.infer<typeof report>
