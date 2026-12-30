import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const DeleteCircuit = async (owner: ObjectId, params: TInput): Promise<TOutput> => {
  const write = await circuitDAL.remove({ owner, _id: new ObjectId(params.id) })
  if (!write.deletedCount) throw AppErrors.conflict()
  const result = { ok: true }
  return output.parse(result)
}
