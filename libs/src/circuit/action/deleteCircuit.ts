import { byId, empty, ok, type TEndpoint } from "../../common"

export const deleteCircuitEndpoint = {
  method: "delete",
  path: "/circuit/:id",
  description: "Delete circuit",
  params: byId,
  body: empty,
  query: empty,
  output: ok
} satisfies TEndpoint
