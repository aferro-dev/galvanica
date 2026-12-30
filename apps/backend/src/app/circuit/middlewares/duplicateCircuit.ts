import { ErrorLog } from "../../common/errorContext"
import { duplicateCircuitEndpoint } from "@galvanica/circuit/action"
import type { THandler } from "../../common/middleware"
import { DuplicateCircuit } from "../../ai/tools/duplicateCircuit/tool"

export const duplicateCircuitMiddleware: THandler<typeof duplicateCircuitEndpoint> = async (req, res, next) => {
  try {
    const result = await DuplicateCircuit(res.locals.user._id, { ...res.locals.input.params, ...res.locals.input.body })
    res.json(result)
  } catch (error) {
    console.error("Failed to duplicate circuit", ErrorLog.errorContext(req, error))
    next(error)
  }
}
