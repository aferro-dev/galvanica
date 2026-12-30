import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ReadLibrary } from "./tool"

export const READ_LIBRARY_TOOL = {
  definition: {
    name: ToolNameEnum.ReadLibrary,
    description: "List circuits grouped by folder",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ReadLibrary
}
