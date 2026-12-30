import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { Connect } from "./tool"

export const CONNECT_TOOL = {
  definition: {
    name: ToolNameEnum.Connect,
    description: "Join two pins",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: Connect
}
