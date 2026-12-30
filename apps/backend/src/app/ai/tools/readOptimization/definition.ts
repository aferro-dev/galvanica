import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ReadOptimization } from "./tool"

export const READ_OPTIMIZATION_TOOL = {
  definition: {
    name: ToolNameEnum.ReadOptimization,
    description: "Read search results in parameter order",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ReadOptimization
}
