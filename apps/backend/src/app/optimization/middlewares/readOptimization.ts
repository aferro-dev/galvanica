import { ErrorLog } from "../../common/errorContext"
import { readOptimizationEndpoint } from "@galvanica/optimization/view"
import type { THandler } from "../../common/middleware"
import { ReadOptimization } from "../../ai/tools/readOptimization/tool"

export const readOptimizationMiddleware: THandler<typeof readOptimizationEndpoint> = async (req, res, next) => {
  try {
    const result = await ReadOptimization(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to read optimization", ErrorLog.errorContext(req, error))
    next(error)
  }
}
