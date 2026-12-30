import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { SweepParameter } from "./tool"

export const SWEEP_PARAMETER_TOOL = {
  definition: {
    name: ToolNameEnum.SweepParameter,
    description: "Linearly sample one parameter",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: SweepParameter
}
