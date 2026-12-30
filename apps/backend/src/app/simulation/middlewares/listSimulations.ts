import { ErrorLog } from "../../common/errorContext"
import { listSimulationsEndpoint } from "@galvanica/simulation/view"
import type { THandler } from "../../common/middleware"
import { ListSimulations } from "../../ai/tools/listSimulations/tool"

export const listSimulationsMiddleware: THandler<typeof listSimulationsEndpoint> = async (req, res, next) => {
  try {
    const result = await ListSimulations(res.locals.user._id, res.locals.input.query)
    res.json(result)
  } catch (error) {
    console.error("Failed to list simulations", ErrorLog.errorContext(req, error))
    next(error)
  }
}
