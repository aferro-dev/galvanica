import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { RunSimulation } from "./tool"

export const RUN_SIMULATION_TOOL = {
  definition: {
    name: ToolNameEnum.RunSimulation,
    description: "Run an analysis of the circuit.",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: RunSimulation
}
