import { ErrorLog } from "../../common/errorContext"
import { logoutAction } from "@galvanica/auth/action"
import type { THandler } from "../../common/middleware"
import { sessionDAL } from "../../initDB"
import { SessionService } from "../session"

export const logoutMiddleware: THandler<typeof logoutAction> = async (req, res, next) => {
  try {
    const token = SessionService.getSessionToken(req)
    if (token) await sessionDAL.revoke(token)
    SessionService.clearSessionCookie(res)
    const result = { ok: true as const }
    res.json(logoutAction.output.parse(result))
  } catch (error) {
    console.error("Failed to sign out the user", ErrorLog.errorContext(req, error))
    next(error)
  }
}
