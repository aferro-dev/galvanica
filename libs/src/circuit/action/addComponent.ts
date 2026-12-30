import { byId, empty, type TEndpoint } from "../../common"
import { circuit, component } from "../view"

export const addComponentEndpoint = {
  method: "post",
  path: "/circuit/:id/component",
  description: "Add one component",
  params: byId,
  body: component,
  query: empty,
  output: circuit
} satisfies TEndpoint
