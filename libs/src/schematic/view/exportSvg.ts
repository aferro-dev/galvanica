import { z } from "zod"
import { empty, type TEndpoint } from "../../common"
import { params } from "./schemas"

export const exportSvgOutput = z.string()

export const exportSvgEndpoint = {
  method: "get",
  path: "/schematic/:circuitId/svg",
  description: "Export schematic as SVG",
  params,
  body: empty,
  query: empty,
  output: exportSvgOutput
} satisfies TEndpoint
