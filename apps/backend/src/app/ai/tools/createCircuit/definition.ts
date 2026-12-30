import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { CreateCircuit } from "./tool"

export const CREATE_CIRCUIT_TOOL = {
  definition: {
    name: ToolNameEnum.CreateCircuit,
    description: "Create a named circuit with optional initial operations" + ". Use reference for component names. For connect provide from and to pins with component reference and terminal. Omit the optional wire id to generate one automatically.",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: CreateCircuit
}
