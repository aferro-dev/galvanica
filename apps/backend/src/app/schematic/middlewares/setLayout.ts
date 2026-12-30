import { ErrorLog } from "../../common/errorContext"
import { setLayoutEndpoint } from "@galvanica/schematic/action"
import type { THandler } from "../../common/middleware"
import { SetLayout } from "../../ai/tools/setLayout/tool"

export const setLayoutMiddleware: THandler<typeof setLayoutEndpoint> = async (req, res, next) => {
  try {
    const result = await SetLayout(res.locals.user._id, { ...res.locals.input.params, ...res.locals.input.body })
    res.json(result)
  } catch (error) {
    console.error("Failed to set layout for schematic", ErrorLog.errorContext(req, error))
    next(error)
  }
}
