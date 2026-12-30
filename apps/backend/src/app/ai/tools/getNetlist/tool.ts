import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { NetlistCompiler } from "../../../simulation/services/compiler"
import { AnalysisEnum } from "@galvanica/simulation/constants"
import { output, type TInput, type TOutput } from "./schema"

export const GetNetlist = async (owner: ObjectId, params: TInput): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(params.id) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const current = document.current
  const result = { netlist: NetlistCompiler.compile(current, { type: AnalysisEnum.Op }) }
  return output.parse(result)
}
