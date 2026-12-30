import { ErrorLog } from "../../common/errorContext"
import { measureBatchEndpoint } from "@galvanica/measurement/action"
import type { THandler } from "../../common/middleware"
import { MeasureBatch } from "../../ai/tools/measureBatch/tool"

export const measureBatchMiddleware: THandler<typeof measureBatchEndpoint> = async (req, res, next) => {
  try {
    const result = await MeasureBatch(res.locals.user._id, res.locals.input.body)
    res.json(result)
  } catch (error) {
    console.error("Failed to calculate the requested measurements", ErrorLog.errorContext(req, error))
    next(error)
  }
}
