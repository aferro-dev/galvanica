import { ErrorLog } from "../../common/errorContext"
import { disconnectEndpoint } from "@galvanica/circuit/action"
import type { THandler } from "../../common/middleware"
import { Disconnect } from "../../ai/tools/disconnect/tool"

export const disconnectMiddleware: THandler<typeof disconnectEndpoint> = async (req, res, next) => {
  try {
    const result = await Disconnect(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to disconnect circuit terminals", ErrorLog.errorContext(req, error))
    next(error)
  }
}
