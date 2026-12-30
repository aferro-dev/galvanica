import { z } from "zod"
import { empty, type TEndpoint } from "../../common"
import { circuit, name } from "../view"
import { circuitChanges } from "./schemas"

export const createCircuitBody = z.strictObject({
  name: name.optional().describe("Short descriptive circuit title in the user's language. Omit for a numbered draft."),
  operations: circuitChanges.optional()
})

export const createCircuitEndpoint = {
  method: "post",
  path: "/circuit",
  description: "Create a named circuit with optional initial operations",
  params: empty,
  body: createCircuitBody,
  query: empty,
  output: circuit
} satisfies TEndpoint
