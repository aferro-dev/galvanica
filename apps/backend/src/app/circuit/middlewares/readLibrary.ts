import { readLibraryEndpoint } from "@galvanica/circuit/view"
import { ErrorLog } from "../../common/errorContext"
import type { THandler } from "../../common/middleware"
import { ReadLibrary } from "../../ai/tools/readLibrary/tool"

export const readLibraryMiddleware: THandler<typeof readLibraryEndpoint> = async (req, res, next) => {
  try {
    const result = await ReadLibrary(res.locals.user._id, {})
    res.json(result)
  } catch (error) {
    console.error("Failed to read circuit library", ErrorLog.errorContext(req, error))
    next(error)
  }
}
