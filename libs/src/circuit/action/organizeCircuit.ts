import { z } from "zod"
import { byId, empty, type TEndpoint } from "../../common"
import { libraryItem, name } from "../view"

export const organizeCircuitBody = z.strictObject({ name, folder: name.nullable() })

export const organizeCircuitEndpoint = {
  method: "patch",
  path: "/circuit/:id",
  description: "Rename and move a circuit. Supply the desired name and folder name or null for root.",
  params: byId,
  body: organizeCircuitBody,
  query: empty,
  output: libraryItem
} satisfies TEndpoint
