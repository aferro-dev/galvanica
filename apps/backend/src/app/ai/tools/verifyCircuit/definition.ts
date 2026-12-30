import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { VerifyCircuit } from "./tool"

export const VERIFY_CIRCUIT_TOOL = {
  definition: {
    name: ToolNameEnum.VerifyCircuit,
    description: "Verify measurements with absolute tolerances in SI units",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: VerifyCircuit
}
