import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ReadVerification } from "./tool"

export const READ_VERIFICATION_TOOL = {
  definition: {
    name: ToolNameEnum.ReadVerification,
    description: "Read a verification report",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ReadVerification
}
