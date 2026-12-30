import { ErrorLog } from "../../common/errorContext"
import { sessionAction } from "@galvanica/auth/action"
import type { THandler } from "../../common/middleware"

export const sessionMiddleware: THandler<typeof sessionAction> = async (req, res, next) => {
  try {
    const result = {
      user: res.locals.user, chatEnabled: true
    }
    res.json(sessionAction.output.parse(result))
  } catch (error) {
    console.error("Failed to read the current session", ErrorLog.errorContext(req, error))
    next(error)
  }
}
