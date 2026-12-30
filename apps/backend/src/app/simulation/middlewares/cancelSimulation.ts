import { ErrorLog } from "../../common/errorContext"
import { cancelSimulationEndpoint } from "@galvanica/simulation/action"
import type { THandler } from "../../common/middleware"
import { CancelSimulation } from "../../ai/tools/cancelSimulation/tool"

export const cancelSimulationMiddleware: THandler<typeof cancelSimulationEndpoint> = async (req, res, next) => {
  try {
    const result = await CancelSimulation(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to cancel simulation", ErrorLog.errorContext(req, error))
    next(error)
  }
}
