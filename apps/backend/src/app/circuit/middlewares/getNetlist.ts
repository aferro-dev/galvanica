import { ErrorLog } from "../../common/errorContext"
import { getNetlistEndpoint } from "@galvanica/circuit/view"
import type { THandler } from "../../common/middleware"
import { GetNetlist } from "../../ai/tools/getNetlist/tool"

export const getNetlistMiddleware: THandler<typeof getNetlistEndpoint> = async (req, res, next) => {
  try {
    const result = await GetNetlist(res.locals.user._id, res.locals.input.params)
    res.json(result)
  } catch (error) {
    console.error("Failed to compile the circuit netlist", ErrorLog.errorContext(req, error))
    next(error)
  }
}
