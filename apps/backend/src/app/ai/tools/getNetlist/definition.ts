import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { GetNetlist } from "./tool"

export const GET_NETLIST_TOOL = {
  definition: {
    name: ToolNameEnum.GetNetlist,
    description: "Compile the operating point netlist",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: GetNetlist
}
