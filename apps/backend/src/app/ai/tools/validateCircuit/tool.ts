import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { InspectCircuit } from "../../../circuit/inspect"
import { output, type TInput, type TOutput } from "./schema"

export const ValidateCircuit = async (owner: ObjectId, params: TInput): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(params.id) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const result = InspectCircuit(document.current)
  return output.parse(result)
}
