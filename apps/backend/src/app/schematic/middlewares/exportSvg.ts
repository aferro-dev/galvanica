import { ErrorLog } from "../../common/errorContext"
import { exportSvgEndpoint } from "@galvanica/schematic/view"
import type { THandler } from "../../common/middleware"
import { ExportSvg } from "../../ai/tools/exportSvg/tool"

export const exportSvgMiddleware: THandler<typeof exportSvgEndpoint> = async (req, res, next) => {
  try {
    const result = await ExportSvg(res.locals.user._id, res.locals.input.params)
    res.type("image/svg+xml").send(result)
  } catch (error) {
    console.error("Failed to export the schematic as SVG", ErrorLog.errorContext(req, error))
    next(error)
  }
}
