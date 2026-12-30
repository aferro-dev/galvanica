import { ErrorLog } from "../../common/errorContext"
import { listMeasurementsEndpoint } from "@galvanica/measurement/view"
import type { THandler } from "../../common/middleware"
import { ListMeasurements } from "../../ai/tools/listMeasurements/tool"

export const listMeasurementsMiddleware: THandler<typeof listMeasurementsEndpoint> = async (req, res, next) => {
  try {
    const result = await ListMeasurements(res.locals.user._id, {})
    res.json(result)
  } catch (error) {
    console.error("Failed to list measurements", ErrorLog.errorContext(req, error))
    next(error)
  }
}
