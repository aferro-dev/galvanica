import { organizeCircuitEndpoint } from "@galvanica/circuit/action"
import { ErrorLog } from "../../common/errorContext"
import type { THandler } from "../../common/middleware"
import { OrganizeCircuit } from "../../ai/tools/organizeCircuit/tool"

export const organizeCircuitMiddleware: THandler<typeof organizeCircuitEndpoint> = async (req, res, next) => {
  try {
    const result = await OrganizeCircuit(res.locals.user._id, { ...res.locals.input.params, ...res.locals.input.body })
    res.json(result)
  } catch (error) {
    console.error("Failed to organize circuit", ErrorLog.errorContext(req, error))
    next(error)
  }
}
