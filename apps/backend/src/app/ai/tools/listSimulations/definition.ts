import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ListSimulations } from "./tool"

export const LIST_SIMULATIONS_TOOL = {
  definition: {
    name: ToolNameEnum.ListSimulations,
    description: "List simulations, newest first",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ListSimulations
}
