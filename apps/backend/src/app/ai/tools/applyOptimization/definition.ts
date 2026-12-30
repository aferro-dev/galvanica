import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ApplyOptimization } from "./tool"

export const APPLY_OPTIMIZATION_TOOL = {
  definition: {
    name: ToolNameEnum.ApplyOptimization,
    description: "Apply the best sample to the circuit",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ApplyOptimization
}
