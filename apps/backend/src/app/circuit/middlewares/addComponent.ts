import { ErrorLog } from "../../common/errorContext"
import { addComponentEndpoint } from "@galvanica/circuit/action"
import type { THandler } from "../../common/middleware"
import { AddComponent } from "../../ai/tools/addComponent/tool"

export const addComponentMiddleware: THandler<typeof addComponentEndpoint> = async (req, res, next) => {
  try {
    const result = await AddComponent(res.locals.user._id, { ...res.locals.input.params, ...res.locals.input.body })
    res.json(result)
  } catch (error) {
    console.error("Failed to add component", ErrorLog.errorContext(req, error))
    next(error)
  }
}
