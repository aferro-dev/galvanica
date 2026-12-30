import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { Disconnect } from "./tool"

export const DISCONNECT_TOOL = {
  definition: {
    name: ToolNameEnum.Disconnect,
    description: "Remove wire by ID",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: Disconnect
}
