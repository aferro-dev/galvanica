import { ErrorLog } from "../../common/errorContext"
import { applyOptimizationEndpoint } from "@galvanica/optimization/action"
import type { THandler } from "../../common/middleware"
import { ApplyOptimization } from "../../ai/tools/applyOptimization/tool"

export const applyOptimizationMiddleware: THandler<typeof applyOptimizationEndpoint> = async (req, res, next) => {
  try {
    const result = await ApplyOptimization(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to apply optimization", ErrorLog.errorContext(req, error))
    next(error)
  }
}
