import { z } from "zod"
import { empty, type TEndpoint } from "../../common"
import { params } from "./schemas"

export const exportFalstadOutput = z.string()

export const exportFalstadEndpoint = {
  method: "get",
  path: "/schematic/:circuitId/falstad",
  description: "Export circuit as Falstad CircuitJS text",
  params,
  body: empty,
  query: empty,
  output: exportFalstadOutput
} satisfies TEndpoint
