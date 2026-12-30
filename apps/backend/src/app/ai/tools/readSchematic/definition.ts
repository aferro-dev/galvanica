import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ReadSchematic } from "./tool"

export const READ_SCHEMATIC_TOOL = {
  definition: {
    name: ToolNameEnum.ReadSchematic,
    description: "Get schematic for the current graph",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ReadSchematic
}
