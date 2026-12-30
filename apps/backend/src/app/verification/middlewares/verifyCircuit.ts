import { ErrorLog } from "../../common/errorContext"
import { verifyCircuitEndpoint } from "@galvanica/verification/action"
import type { THandler } from "../../common/middleware"
import { VerifyCircuit } from "../../ai/tools/verifyCircuit/tool"

export const verifyCircuitMiddleware: THandler<typeof verifyCircuitEndpoint> = async (req, res, next) => {
  try {
    const result = await VerifyCircuit(res.locals.user._id, res.locals.input.body)
    res.json(result)
  } catch (error) {
    console.error("Failed to verify circuit", ErrorLog.errorContext(req, error))
    next(error)
  }
}
