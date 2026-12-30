import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { Measure } from "./tool"

export const MEASURE_TOOL = {
  definition: {
    name: ToolNameEnum.Measure,
    description: "Measure a signal. Reference is input for AC ratios, current for power. Supply lower/upper rails for clipping. at selects nearest sample.",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: Measure
}
