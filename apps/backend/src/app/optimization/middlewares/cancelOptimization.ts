import { ErrorLog } from "../../common/errorContext"
import { cancelOptimizationEndpoint } from "@galvanica/optimization/action"
import type { THandler } from "../../common/middleware"
import { CancelOptimization } from "../../ai/tools/cancelOptimization/tool"

export const cancelOptimizationMiddleware: THandler<typeof cancelOptimizationEndpoint> = async (req, res, next) => {
  try {
    const result = await CancelOptimization(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to cancel optimization", ErrorLog.errorContext(req, error))
    next(error)
  }
}
