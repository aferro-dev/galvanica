import { reportErrorAction } from "@galvanica/common/action"
import { AppErrors } from "../error"
import { ErrorLog } from "../errorContext"
import type { THandler } from "../middleware"

export const reportErrorMiddleware: THandler<typeof reportErrorAction> = (req, res, next) => {
  try {
    AppErrors.browser(res.locals.input.body)
    res.json({ ok: true })
  } catch (error) {
    console.error("Failed to record browser exception", ErrorLog.errorContext(req, error))
    next(error)
  }
}
