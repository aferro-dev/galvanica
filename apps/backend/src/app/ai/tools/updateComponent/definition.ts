import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { UpdateComponent } from "./tool"

export const UPDATE_COMPONENT_TOOL = {
  definition: {
    name: ToolNameEnum.UpdateComponent,
    description: "Patch SI parameters by reference or click a momentary button with empty parameters",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: UpdateComponent
}
