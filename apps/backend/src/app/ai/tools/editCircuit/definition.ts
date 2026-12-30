import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { EditCircuit } from "./tool"

export const EDIT_CIRCUIT_TOOL = {
  definition: {
    name: ToolNameEnum.EditCircuit,
    description: "Atomically edit a graph in order",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: EditCircuit
}
