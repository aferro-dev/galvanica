import { INTERNAL_ERROR } from "@galvanica/common/constants"
import { HttpStatusEnum, ErrorCodeEnum } from "../constants"
import { ErrorLog } from "../errorContext"
import type { Request, RequestHandler, ErrorRequestHandler } from "express"
import type { ObjectId } from "mongodb"
import { z } from "zod"
import type { TEndpoint, TInput } from "@galvanica/common"
import { AppError, AppErrors } from "../error"

export type THandler<E extends TEndpoint> = RequestHandler<
  Record<string, string>, z.output<E["output"]>, unknown, Request["query"],
  { input: z.output<TInput<E>>, user: { _id: ObjectId, username: string, role: string } }
>

export const validateAndParse = (schemas: Partial<Pick<TEndpoint, "params" | "query" | "body">>): RequestHandler => {
  const empty = z.strictObject({})
  const input = z.strictObject({ params: empty, query: empty, body: empty, ...schemas })
  return (req, res, next) => {
    try {
      const parsed = input.safeParse({
        params: req.params,
        query: req.query,
        body: req.body === undefined ? {} : req.body
      })
      if (!parsed.success) throw new AppError("Invalid request", HttpStatusEnum.BadRequest, ErrorCodeEnum.VALIDATION, parsed.error.issues)
      res.locals.input = parsed.data
      next()
    } catch (error) {
      console.error("Failed to validate request input", ErrorLog.errorContext(req, error))
      next(error)
    }
  }
}

export const handleError: ErrorRequestHandler = (error, req, res, next) => {
  try {
    AppErrors.from(error)
    if (res.headersSent) {
      res.destroy()
      return
    }
    res.removeHeader("Content-Range")
    res.removeHeader("Content-Encoding")
    res.removeHeader("Content-Length")
    res.status(HttpStatusEnum.InternalServerError).type("json").json({ message: INTERNAL_ERROR })
  } catch (responseError) {
    console.error("Failed to send the HTTP error response", ErrorLog.errorContext(req, responseError))
    res.destroy()
  }
}
