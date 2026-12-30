import { ErrorLog } from "../../common/errorContext"
import { plotSimulationEndpoint } from "@galvanica/simulation/view"
import type { THandler } from "../../common/middleware"
import { PlotSimulation } from "../../ai/tools/plotSimulation/tool"

export const plotSimulationMiddleware: THandler<typeof plotSimulationEndpoint> = async (req, res, next) => {
  try {
    const result = await PlotSimulation(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to prepare the simulation plot", ErrorLog.errorContext(req, error))
    next(error)
  }
}
