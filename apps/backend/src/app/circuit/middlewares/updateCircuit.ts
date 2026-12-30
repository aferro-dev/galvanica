import { ErrorLog } from "../../common/errorContext"
import { updateCircuitEndpoint } from "@galvanica/circuit/action"
import type { THandler } from "../../common/middleware"
import { UpdateCircuit } from "../../ai/tools/updateCircuit/tool"

export const updateCircuitMiddleware: THandler<typeof updateCircuitEndpoint> = async (req, res, next) => {
  try {
    const result = await UpdateCircuit(res.locals.user._id, { ...res.locals.input.params, ...res.locals.input.body })
    res.json(result)
  } catch (error) {
    console.error("Failed to update circuit", ErrorLog.errorContext(req, error))
    next(error)
  }
}
