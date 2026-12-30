import { ErrorLog } from "../../common/errorContext"
import { readSchematicEndpoint } from "@galvanica/schematic/view"
import type { THandler } from "../../common/middleware"
import { ReadSchematic } from "../../ai/tools/readSchematic/tool"

export const readSchematicMiddleware: THandler<typeof readSchematicEndpoint> = async (req, res, next) => {
  try {
    const result = await ReadSchematic(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to read schematic", ErrorLog.errorContext(req, error))
    next(error)
  }
}
