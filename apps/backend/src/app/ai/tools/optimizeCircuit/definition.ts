import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { OptimizeCircuit } from "./tool"

export const OPTIMIZE_CIRCUIT_TOOL = {
  definition: {
    name: ToolNameEnum.OptimizeCircuit,
    description: "Search bounded parameter ranges for one measured target",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: OptimizeCircuit
}
