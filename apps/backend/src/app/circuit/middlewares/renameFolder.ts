import { renameFolderEndpoint } from "@galvanica/circuit/action"
import { ErrorLog } from "../../common/errorContext"
import type { THandler } from "../../common/middleware"
import { RenameFolder } from "../../ai/tools/renameFolder/tool"

export const renameFolderMiddleware: THandler<typeof renameFolderEndpoint> = async (req, res, next) => {
  try {
    const result = await RenameFolder(res.locals.user._id, res.locals.input.body)
    res.json(result)
  } catch (error) {
    console.error("Failed to rename folder", ErrorLog.errorContext(req, error))
    next(error)
  }
}
