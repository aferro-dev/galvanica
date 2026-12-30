import type { z } from "zod"
import { byId, empty, type TEndpoint } from "../../common"
import { circuit, connectionId, wire } from "../view"

export const connectBody = wire.extend({ connectionId: connectionId.optional() })

export const connectEndpoint = {
  method: "post",
  path: "/circuit/:id/connection",
  description: "Join two pins",
  params: byId,
  body: connectBody,
  query: empty,
  output: circuit
} satisfies TEndpoint

export type TConnect = z.output<typeof connectEndpoint.body>
