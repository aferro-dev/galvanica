import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ReadResults } from "./tool"

export const READ_RESULTS_TOOL = {
  definition: {
    name: ToolNameEnum.ReadResults,
    description: "Read raw SI samples, optionally select one signal",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ReadResults
}
