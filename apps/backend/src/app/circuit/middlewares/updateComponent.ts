import { ErrorLog } from "../../common/errorContext"
import { updateComponentEndpoint } from "@galvanica/circuit/action"
import type { THandler } from "../../common/middleware"
import { UpdateComponent } from "../../ai/tools/updateComponent/tool"

export const updateComponentMiddleware: THandler<typeof updateComponentEndpoint> = async (req, res, next) => {
  try {
    const result = await UpdateComponent(res.locals.user._id, { ...res.locals.input.params, ...res.locals.input.body })
    res.json(result)
  } catch (error) {
    console.error("Failed to update component", ErrorLog.errorContext(req, error))
    next(error)
  }
}
