import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ExportFalstad } from "./tool"

export const EXPORT_FALSTAD_TOOL = {
  definition: {
    name: ToolNameEnum.ExportFalstad,
    description: "Export circuit as Falstad CircuitJS text",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ExportFalstad
}
