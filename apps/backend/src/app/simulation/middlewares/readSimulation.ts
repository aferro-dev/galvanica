import { WAIT_HEADER, WAIT_FOR_JOB } from "@galvanica/common/constants"
import { ErrorLog } from "../../common/errorContext"
import { readSimulationEndpoint } from "@galvanica/simulation/view"
import type { THandler } from "../../common/middleware"
import { ReadSimulation } from "../../ai/tools/readSimulation/tool"

export const readSimulationMiddleware: THandler<typeof readSimulationEndpoint> = async (req, res, next) => {
  try {
    const controller = req.get(WAIT_HEADER) === WAIT_FOR_JOB ? new AbortController() : undefined
    if (controller) {
      res.once("close", () => { if (!res.writableEnded) controller.abort() })
      if (res.destroyed) controller.abort()
    }
    const result = await ReadSimulation(res.locals.user._id, res.locals.input.params, controller?.signal)
    res.json(result)
  } catch (error) {
    console.error("Failed to read simulation", ErrorLog.errorContext(req, error))
    next(error)
  }
}
