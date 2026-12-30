import { ErrorLog } from "../../common/errorContext"
import { listSignalsEndpoint } from "@galvanica/simulation/view"
import type { THandler } from "../../common/middleware"
import { ListSignals } from "../../ai/tools/listSignals/tool"

export const listSignalsMiddleware: THandler<typeof listSignalsEndpoint> = async (req, res, next) => {
  try {
    const result = await ListSignals(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to list signals", ErrorLog.errorContext(req, error))
    next(error)
  }
}
