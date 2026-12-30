import type { Request } from "express"
import { AppErrors } from "./error"

export const ErrorLog = (() => {
  const errorContext = (req: Request, error: unknown) => {
    const { errorId, code, statusCode } = AppErrors.from(error)
    return { errorId, method: req.method, route: req.route?.path ?? req.baseUrl, code, status: statusCode }
  }

  return { errorContext }
})()
