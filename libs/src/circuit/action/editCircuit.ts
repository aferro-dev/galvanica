import { z } from "zod"
import { byId, empty, type TEndpoint } from "../../common"
import { circuit, name } from "../view"
import { circuitChanges } from "./schemas"

export const editCircuitBody = z.strictObject({
  suggestedName: name.optional().describe("Concise circuit title in the user's language. Only applied to an automatically numbered draft."),
  operations: circuitChanges
})

export const editCircuitEndpoint = {
  method: "post",
  path: "/circuit/:id/operations",
  description: "Atomically edit a graph in order",
  params: byId,
  body: editCircuitBody,
  query: empty,
  output: circuit
} satisfies TEndpoint
