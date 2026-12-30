import { WAIT_HEADER, WAIT_FOR_JOB } from "@galvanica/common/constants"
import { ErrorLog } from "../../common/errorContext"
import { optimizeCircuitEndpoint } from "@galvanica/optimization/action"
import type { THandler } from "../../common/middleware"
import { OptimizeCircuit } from "../../ai/tools/optimizeCircuit/tool"

export const optimizeCircuitMiddleware: THandler<typeof optimizeCircuitEndpoint> = async (req, res, next) => {
  try {
    const controller = req.get(WAIT_HEADER) === WAIT_FOR_JOB ? new AbortController() : undefined
    if (controller) {
      res.once("close", () => { if (!res.writableEnded) controller.abort() })
      if (res.destroyed) controller.abort()
    }
    const result = await OptimizeCircuit(res.locals.user._id, res.locals.input.body, controller?.signal)
    res.json(result)
  } catch (error) {
    console.error("Failed to optimize circuit", ErrorLog.errorContext(req, error))
    next(error)
  }
}
