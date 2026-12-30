import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { CancelOptimization } from "./tool"

export const CANCEL_OPTIMIZATION_TOOL = {
  definition: {
    name: ToolNameEnum.CancelOptimization,
    description: "Stop a parameter search",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: CancelOptimization
}
