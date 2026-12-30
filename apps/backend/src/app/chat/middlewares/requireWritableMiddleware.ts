import type { RequestHandler } from "express"
import { AppErrors } from "../../common/error"
import { ErrorLog } from "../../common/errorContext"
import { ChatService } from "../service"

export const requireWritableMiddleware: RequestHandler = (req, res, next) => {
  try {
    if (!ChatService.canWrite(res.locals.user._id)) throw AppErrors.conflict()
    next()
  } catch (error) {
    console.error("Failed to check workspace write access", ErrorLog.errorContext(req, error))
    next(error)
  }
}
