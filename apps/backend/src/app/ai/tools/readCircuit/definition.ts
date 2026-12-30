import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { ReadCircuit } from "./tool"

export const READ_CIRCUIT_TOOL = {
  definition: {
    name: ToolNameEnum.ReadCircuit,
    description: "Read graph",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: ReadCircuit
}
