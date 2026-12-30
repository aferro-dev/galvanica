import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ListMeasurements } from "./tool"

export const LIST_MEASUREMENTS_TOOL = {
  definition: {
    name: ToolNameEnum.ListMeasurements,
    description: "List available metrics",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ListMeasurements
}
