import { WAIT_HEADER, WAIT_FOR_JOB } from "@galvanica/common/constants"
import { ErrorLog } from "../../common/errorContext"
import { runSimulationEndpoint } from "@galvanica/simulation/action"
import type { THandler } from "../../common/middleware"
import { RunSimulation } from "../../ai/tools/runSimulation/tool"

export const runSimulationMiddleware: THandler<typeof runSimulationEndpoint> = async (req, res, next) => {
  try {
    const controller = req.get(WAIT_HEADER) === WAIT_FOR_JOB ? new AbortController() : undefined
    if (controller) {
      res.once("close", () => { if (!res.writableEnded) controller.abort() })
      if (res.destroyed) controller.abort()
    }
    const result = await RunSimulation(res.locals.user._id, res.locals.input.body, controller?.signal)
    res.json(result)
  } catch (error) {
    console.error("Failed to run simulation", ErrorLog.errorContext(req, error))
    next(error)
  }
}
