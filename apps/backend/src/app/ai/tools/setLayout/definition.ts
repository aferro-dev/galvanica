import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { SetLayout } from "./tool"

export const SET_LAYOUT_TOOL = {
  definition: {
    name: ToolNameEnum.SetLayout,
    description: "Move or rotate one or more components by reference. Coordinates are absolute centers, x right, y down, rotation clockwise in degrees. Omitted parts stay in place.",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: SetLayout
}
