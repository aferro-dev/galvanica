import { HttpStatusEnum, ErrorCodeEnum } from "../../common/constants"
import { ErrorLog } from "../../common/errorContext"
import type { RequestHandler } from "express"
import { sessionDAL, userDAL } from "../../initDB"
import { AppError } from "../../common/error"
import { SessionService } from "../session"

export const verifySession: RequestHandler = async (req, res, next) => {
  try {
    const token = SessionService.getSessionToken(req)
    const session = token && await sessionDAL.findActive(token)
    const user = session && await userDAL.byId(session.userId)
    if (!user) {
      if (session && token) await sessionDAL.revoke(token)
      SessionService.clearSessionCookie(res)
      throw new AppError("Unauthenticated", HttpStatusEnum.Unauthorized, ErrorCodeEnum.UNAUTHENTICATED)
    }
    res.locals.user = user
    next()
  } catch (error) {
    console.error("Failed to verify the user session", ErrorLog.errorContext(req, error))
    next(error)
  }
}
