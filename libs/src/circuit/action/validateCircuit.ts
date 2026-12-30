import { z } from "zod"
import { byId, empty, type TEndpoint } from "../../common"

export const validateCircuitOutput = z.object({ valid: z.boolean(), issues: z.array(z.string()), nodes: z.record(z.string(), z.string()) })

export const validateCircuitEndpoint = {
  method: "post",
  path: "/circuit/:id/validate",
  description: "Check connections and get terminal to node mapping",
  params: byId,
  body: empty,
  query: empty,
  output: validateCircuitOutput
} satisfies TEndpoint
