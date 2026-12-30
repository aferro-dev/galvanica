import { byId, empty, type TEndpoint } from "../../common"
import { circuit, reference } from "../view"

export const removeComponentParams = byId.extend({ componentId: reference })

export const removeComponentEndpoint = {
  method: "delete",
  path: "/circuit/:id/component/:componentId",
  description: "Remove component and attached wires",
  params: removeComponentParams,
  body: empty,
  query: empty,
  output: circuit
} satisfies TEndpoint
