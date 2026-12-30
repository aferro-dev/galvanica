import { ErrorLog } from "../../common/errorContext"
import { listCircuitsEndpoint } from "@galvanica/circuit/view"
import type { THandler } from "../../common/middleware"
import { ListCircuits } from "../../ai/tools/listCircuits/tool"

export const listCircuitsMiddleware: THandler<typeof listCircuitsEndpoint> = async (req, res, next) => {
  try {
    const result = await ListCircuits(res.locals.user._id, res.locals.input.query)
    res.json(result)
  } catch (error) {
    console.error("Failed to list circuits", ErrorLog.errorContext(req, error))
    next(error)
  }
}
