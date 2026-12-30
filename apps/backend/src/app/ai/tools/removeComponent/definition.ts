import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { RemoveComponent } from "./tool"

export const REMOVE_COMPONENT_TOOL = {
  definition: {
    name: ToolNameEnum.RemoveComponent,
    description: "Remove component and attached wires",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: RemoveComponent
}
