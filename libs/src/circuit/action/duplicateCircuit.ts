import { z } from "zod"
import { byId, empty, type TEndpoint } from "../../common"
import { circuit, name } from "../view"

export const duplicateCircuitBody = z.strictObject({ name })

export const duplicateCircuitEndpoint = {
  method: "post",
  path: "/circuit/:id/duplicate",
  description: "Copy a circuit",
  params: byId,
  body: duplicateCircuitBody,
  query: empty,
  output: circuit
} satisfies TEndpoint
