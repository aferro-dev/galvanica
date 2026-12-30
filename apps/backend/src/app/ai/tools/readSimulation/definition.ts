import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ReadSimulation } from "./tool"

export const READ_SIMULATION_TOOL = {
  definition: {
    name: ToolNameEnum.ReadSimulation,
    description: "Check execution status",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ReadSimulation
}
