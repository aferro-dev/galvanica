import { ErrorLog } from "../../common/errorContext"
import { deleteCircuitEndpoint } from "@galvanica/circuit/action"
import type { THandler } from "../../common/middleware"
import { DeleteCircuit } from "../../ai/tools/deleteCircuit/tool"

export const deleteCircuitMiddleware: THandler<typeof deleteCircuitEndpoint> = async (req, res, next) => {
  try {
    const result = await DeleteCircuit(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to delete circuit", ErrorLog.errorContext(req, error))
    next(error)
  }
}
