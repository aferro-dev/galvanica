import { empty, type TEndpoint } from "../../common"
import { params, storedSchematic } from "./schemas"

export const readSchematicOutput = storedSchematic.required()

export const readSchematicEndpoint = {
  method: "get",
  path: "/schematic/:circuitId",
  description: "Get schematic for the current graph",
  params,
  body: empty,
  query: empty,
  output: readSchematicOutput
} satisfies TEndpoint
