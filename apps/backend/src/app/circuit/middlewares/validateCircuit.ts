import { ErrorLog } from "../../common/errorContext"
import { validateCircuitEndpoint } from "@galvanica/circuit/action"
import type { THandler } from "../../common/middleware"
import { ValidateCircuit } from "../../ai/tools/validateCircuit/tool"

export const validateCircuitMiddleware: THandler<typeof validateCircuitEndpoint> = async (req, res, next) => {
  try {
    const result = await ValidateCircuit(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to validate circuit", ErrorLog.errorContext(req, error))
    next(error)
  }
}
