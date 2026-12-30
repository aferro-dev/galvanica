import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { MeasureBatch } from "./tool"

export const MEASURE_BATCH_TOOL = {
  definition: {
    name: ToolNameEnum.MeasureBatch,
    description: "Measure multiple signals",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: MeasureBatch
}
