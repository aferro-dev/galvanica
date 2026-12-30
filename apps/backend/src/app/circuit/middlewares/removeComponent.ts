import { ErrorLog } from "../../common/errorContext"
import { removeComponentEndpoint } from "@galvanica/circuit/action"
import type { THandler } from "../../common/middleware"
import { RemoveComponent } from "../../ai/tools/removeComponent/tool"

export const removeComponentMiddleware: THandler<typeof removeComponentEndpoint> = async (req, res, next) => {
  try {
    const result = await RemoveComponent(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to remove component", ErrorLog.errorContext(req, error))
    next(error)
  }
}
