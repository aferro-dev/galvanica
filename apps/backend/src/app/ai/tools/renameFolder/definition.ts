import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import type { TToolDefinition } from "../../models"
import { z } from "zod"
import { input, output } from "./schema"
import { RenameFolder } from "./tool"

export const RENAME_FOLDER_TOOL = {
  definition: {
    name: ToolNameEnum.RenameFolder,
    description: "Rename a circuit folder",
    parameters: z.toJSONSchema(input, { io: "input" })
  } satisfies TToolDefinition,
  schema: input,
  output,
  execute: RenameFolder
}
