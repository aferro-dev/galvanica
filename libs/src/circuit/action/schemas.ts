import { z } from "zod"
import { CircuitChangeEnum as Op } from "../constants"
import { component, connectionId, parameters, reference, wire } from "../view"

export const circuitChange = z.discriminatedUnion("type", [
  component.safeExtend({ type: z.literal(Op.Add) }),
  z.strictObject({ type: z.literal(Op.Update), reference, parameters }),
  z.strictObject({ type: z.literal(Op.Remove), reference }),
  wire.extend({ type: z.literal(Op.Connect), id: connectionId.optional() }),
  z.strictObject({ type: z.literal(Op.Disconnect), connectionId })
])
export type TCircuitChange = z.infer<typeof circuitChange>
export const circuitChanges = z.array(circuitChange).min(1)
