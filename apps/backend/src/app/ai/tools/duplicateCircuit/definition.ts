import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { DuplicateCircuit } from "./tool"

export const DUPLICATE_CIRCUIT_TOOL = {
  definition: {
    name: ToolNameEnum.DuplicateCircuit,
    description: "Copy a circuit",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: DuplicateCircuit
}
