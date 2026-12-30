import { ErrorLog } from "../../common/errorContext"
import { connectEndpoint } from "@galvanica/circuit/action"
import type { THandler } from "../../common/middleware"
import { Connect } from "../../ai/tools/connect/tool"

export const connectMiddleware: THandler<typeof connectEndpoint> = async (req, res, next) => {
  try {
    const result = await Connect(res.locals.user._id, { ...res.locals.input.params, ...res.locals.input.body })
    res.json(result)
  } catch (error) {
    console.error("Failed to connect circuit terminals", ErrorLog.errorContext(req, error))
    next(error)
  }
}
