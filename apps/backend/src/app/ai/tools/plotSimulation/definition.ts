import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { PlotSimulation } from "./tool"

export const PLOT_SIMULATION_TOOL = {
  definition: {
    name: ToolNameEnum.PlotSimulation,
    description: "Read voltage magnitudes and samples for display",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: PlotSimulation
}
