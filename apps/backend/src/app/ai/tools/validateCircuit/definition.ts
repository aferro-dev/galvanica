import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ValidateCircuit } from "./tool"

export const VALIDATE_CIRCUIT_TOOL = {
  definition: {
    name: ToolNameEnum.ValidateCircuit,
    description: "Check connections and get terminal to node mapping",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ValidateCircuit
}
