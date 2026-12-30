import { ErrorLog } from "../../common/errorContext"
import { measureEndpoint } from "@galvanica/measurement/action"
import type { THandler } from "../../common/middleware"
import { Measure } from "../../ai/tools/measure/tool"

export const measureMiddleware: THandler<typeof measureEndpoint> = async (req, res, next) => {
  try {
    const result = await Measure(res.locals.user._id, res.locals.input.body)
    res.json(result)
  } catch (error) {
    console.error("Failed to measure the simulation signal", ErrorLog.errorContext(req, error))
    next(error)
  }
}
