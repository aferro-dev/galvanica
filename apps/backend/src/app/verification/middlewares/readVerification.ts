import { ErrorLog } from "../../common/errorContext"
import { readVerificationEndpoint } from "@galvanica/verification/view"
import type { THandler } from "../../common/middleware"
import { ReadVerification } from "../../ai/tools/readVerification/tool"

export const readVerificationMiddleware: THandler<typeof readVerificationEndpoint> = async (req, res, next) => {
  try {
    const result = await ReadVerification(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to read verification", ErrorLog.errorContext(req, error))
    next(error)
  }
}
