import { randomUUID } from "node:crypto"
import { ZodError } from "zod"
import type { TBrowserError } from "@galvanica/common/action"
import { HttpStatusEnum, ErrorCodeEnum } from "./constants"

export class AppError extends Error {
  readonly errorId = randomUUID()
  constructor(message: string, public statusCode: number = HttpStatusEnum.UnprocessableEntity,
    public code: string = ErrorCodeEnum.INVALID_OPERATION, public details?: unknown, cause?: unknown) {
    super(message, { cause })
    this.name = "AppError"
    AppErrors.log(this)
  }
}

export const AppErrors = (() => {
  const wrapped = new WeakMap<Error, AppError>()
  const frames = (error: Error) => error.stack?.split("\n").filter(line => line.startsWith("    at "))
  const log = (error: AppError) => {
    const { errorId, code, message, statusCode, cause, details } = error
    const issues = cause instanceof ZodError ? cause.issues : code === ErrorCodeEnum.VALIDATION && Array.isArray(details) ? details : undefined
    console.error("AppError", {
      errorId, code, message, statusCode, frames: frames(error),
      ...(issues && { issues: issues.map(({ code, path }) => ({ code, path })) }),
      ...(cause instanceof Error && { cause: { type: cause.name, frames: frames(cause) } }),
      ...(code === ErrorCodeEnum.CLIENT_ERROR && { browser: details })
    })
  }
  const browser = (details: TBrowserError) =>
    new AppError("Browser exception", HttpStatusEnum.InternalServerError, ErrorCodeEnum.CLIENT_ERROR, details)
  const missing = () => new AppError("Resource not found", HttpStatusEnum.NotFound, ErrorCodeEnum.NOT_FOUND)
  const conflict = () => new AppError("Concurrent update", HttpStatusEnum.Conflict, ErrorCodeEnum.WRITE_CONFLICT)
  const invalid = (message: string) => new AppError(message, HttpStatusEnum.UnprocessableEntity, ErrorCodeEnum.INVALID_CIRCUIT)
  const from = (cause: unknown) => {
    if (cause instanceof AppError) return cause
    const existing = cause instanceof Error && wrapped.get(cause)
    if (existing) return existing
    const error = new AppError("Unable to complete operation", HttpStatusEnum.InternalServerError, ErrorCodeEnum.INTERNAL, undefined, cause)
    if (cause instanceof Error) wrapped.set(cause, error)
    return error
  }

  return { from, missing, conflict, invalid, browser, log }
})()
