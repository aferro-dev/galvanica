import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { AddComponent } from "./tool"

export const ADD_COMPONENT_TOOL = {
  definition: {
    name: ToolNameEnum.AddComponent,
    description: "Add one component",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: AddComponent
}
