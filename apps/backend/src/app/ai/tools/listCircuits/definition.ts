import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ListCircuits } from "./tool"

export const LIST_CIRCUITS_TOOL = {
  definition: {
    name: ToolNameEnum.ListCircuits,
    description: "List saved circuits",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ListCircuits
}
