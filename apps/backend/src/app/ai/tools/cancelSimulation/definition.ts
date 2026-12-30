import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { CancelSimulation } from "./tool"

export const CANCEL_SIMULATION_TOOL = {
  definition: {
    name: ToolNameEnum.CancelSimulation,
    description: "Cancel a running analysis",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: CancelSimulation
}
