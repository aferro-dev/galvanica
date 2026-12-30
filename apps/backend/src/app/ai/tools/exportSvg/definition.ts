import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ExportSvg } from "./tool"

export const EXPORT_SVG_TOOL = {
  definition: {
    name: ToolNameEnum.ExportSvg,
    description: "Export schematic as SVG",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ExportSvg
}
