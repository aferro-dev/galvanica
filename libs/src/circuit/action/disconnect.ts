import { byId, empty, type TEndpoint } from "../../common"
import { circuit, connectionId } from "../view"

export const disconnectParams = byId.extend({ connectionId })

export const disconnectEndpoint = {
  method: "delete",
  path: "/circuit/:id/connection/:connectionId",
  description: "Remove wire by ID",
  params: disconnectParams,
  body: empty,
  query: empty,
  output: circuit
} satisfies TEndpoint
