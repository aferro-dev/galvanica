import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ListVerifications } from "./tool"

export const LIST_VERIFICATIONS_TOOL = {
  definition: {
    name: ToolNameEnum.ListVerifications,
    description: "List simulation checks",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ListVerifications
}
