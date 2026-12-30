import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { UpdateCircuit } from "./tool"

export const UPDATE_CIRCUIT_TOOL = {
  definition: {
    name: ToolNameEnum.UpdateCircuit,
    description: "Replace a complete graph",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: UpdateCircuit
}
