import { ErrorLog } from "../../common/errorContext"
import { readCircuitEndpoint } from "@galvanica/circuit/view"
import type { THandler } from "../../common/middleware"
import { ReadCircuit } from "../../ai/tools/readCircuit/tool"

export const readCircuitMiddleware: THandler<typeof readCircuitEndpoint> = async (req, res, next) => {
  try {
    const result = await ReadCircuit(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to read circuit", ErrorLog.errorContext(req, error))
    next(error)
  }
}
