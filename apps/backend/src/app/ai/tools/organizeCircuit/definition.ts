import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { OrganizeCircuit } from "./tool"

export const ORGANIZE_CIRCUIT_TOOL = {
  definition: {
    name: ToolNameEnum.OrganizeCircuit,
    description: "Rename and move a circuit. Supply the desired name and folder name or null for root.",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: OrganizeCircuit
}
