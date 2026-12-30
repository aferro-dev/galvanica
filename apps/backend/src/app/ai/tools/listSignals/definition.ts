import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ListSignals } from "./tool"

export const LIST_SIGNALS_TOOL = {
  definition: {
    name: ToolNameEnum.ListSignals,
    description: "Discover signal names for measurement",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ListSignals
}
