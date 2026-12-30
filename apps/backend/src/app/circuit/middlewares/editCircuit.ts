import { ErrorLog } from "../../common/errorContext"
import { editCircuitEndpoint } from "@galvanica/circuit/action"
import type { THandler } from "../../common/middleware"
import { EditCircuit } from "../../ai/tools/editCircuit/tool"

export const editCircuitMiddleware: THandler<typeof editCircuitEndpoint> = async (req, res, next) => {
  try {
    const result = await EditCircuit(res.locals.user._id, { ...res.locals.input.params, ...res.locals.input.body })
    res.json(result)
  } catch (error) {
    console.error("Failed to apply circuit edits", ErrorLog.errorContext(req, error))
    next(error)
  }
}
