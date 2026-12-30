import { ErrorLog } from "../../common/errorContext"
import { exportFalstadEndpoint } from "@galvanica/schematic/view"
import type { THandler } from "../../common/middleware"
import { ExportFalstad } from "../../ai/tools/exportFalstad/tool"

export const exportFalstadMiddleware: THandler<typeof exportFalstadEndpoint> = async (req, res, next) => {
  try {
    const result = await ExportFalstad(res.locals.user._id, res.locals.input.params)
    res.type("text/plain").send(result)
  } catch (error) {
    console.error("Failed to export the schematic as Falstad text", ErrorLog.errorContext(req, error))
    next(error)
  }
}
