import { ErrorLog } from "../../common/errorContext"
import { createCircuitEndpoint } from "@galvanica/circuit/action"
import type { THandler } from "../../common/middleware"
import { CreateCircuit } from "../../ai/tools/createCircuit/tool"

export const createCircuitMiddleware: THandler<typeof createCircuitEndpoint> = async (req, res, next) => {
  try {
    const result = await CreateCircuit(res.locals.user._id, res.locals.input.body)
    res.json(result)
  } catch (error) {
    console.error("Failed to create circuit", ErrorLog.errorContext(req, error))
    next(error)
  }
}
