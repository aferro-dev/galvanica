import { z } from "zod"
import { empty, id, type TEndpoint } from "../../common"
import { circuit } from "../../circuit/view"
import { layout } from "../view/layout"

export const setLayoutParams = z.strictObject({ circuitId: id })

export const setLayoutEndpoint = {
  method: "patch",
  path: "/schematic/:circuitId",
  description: "Move or rotate one or more components by reference. Coordinates are absolute centers, x right, y down, rotation clockwise in degrees. Omitted parts stay in place.",
  params: setLayoutParams,
  body: layout,
  query: empty,
  output: circuit
} satisfies TEndpoint
