import { ErrorLog } from "../../common/errorContext"
import { listVerificationsEndpoint } from "@galvanica/verification/view"
import type { THandler } from "../../common/middleware"
import { ListVerifications } from "../../ai/tools/listVerifications/tool"

export const listVerificationsMiddleware: THandler<typeof listVerificationsEndpoint> = async (req, res, next) => {
  try {
    const result = await ListVerifications(res.locals.user._id, res.locals.input.query)
    res.json(result)
  } catch (error) {
    console.error("Failed to list verifications", ErrorLog.errorContext(req, error))
    next(error)
  }
}
