import { WAIT_HEADER, WAIT_FOR_JOB } from "@galvanica/common/constants"
import { ErrorLog } from "../../common/errorContext"
import { sweepParameterEndpoint } from "@galvanica/optimization/action"
import type { THandler } from "../../common/middleware"
import { SweepParameter } from "../../ai/tools/sweepParameter/tool"

export const sweepParameterMiddleware: THandler<typeof sweepParameterEndpoint> = async (req, res, next) => {
  try {
    const controller = req.get(WAIT_HEADER) === WAIT_FOR_JOB ? new AbortController() : undefined
    if (controller) {
      res.once("close", () => { if (!res.writableEnded) controller.abort() })
      if (res.destroyed) controller.abort()
    }
    const result = await SweepParameter(res.locals.user._id, res.locals.input.body, controller?.signal)
    res.json(result)
  } catch (error) {
    console.error("Failed to run the parameter sweep", ErrorLog.errorContext(req, error))
    next(error)
  }
}
