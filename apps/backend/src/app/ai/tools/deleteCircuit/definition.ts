import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { DeleteCircuit } from "./tool"

export const DELETE_CIRCUIT_TOOL = {
  definition: {
    name: ToolNameEnum.DeleteCircuit,
    description: "Delete circuit",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: DeleteCircuit
}
