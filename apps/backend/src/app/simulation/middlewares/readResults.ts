import { ErrorLog } from "../../common/errorContext"
import { readResultsEndpoint } from "@galvanica/simulation/view"
import type { THandler } from "../../common/middleware"
import { ReadResults } from "../../ai/tools/readResults/tool"

export const readResultsMiddleware: THandler<typeof readResultsEndpoint> = async (req, res, next) => {
  try {
    const result = await ReadResults(res.locals.user._id, { ...res.locals.input.params, ...res.locals.input.query })
    res.json(result)
  } catch (error) {
    console.error("Failed to read simulation results", ErrorLog.errorContext(req, error))
    next(error)
  }
}
