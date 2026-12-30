import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const OrganizeCircuit = async (owner: ObjectId, { id, ...body }: TInput): Promise<TOutput> => {
  const result = { id, ...body, updatedAt: new Date().toISOString() }
  const write = await circuitDAL.organizeCircuit({ owner, _id: new ObjectId(id) }, result)
  if (!write.matchedCount) throw AppErrors.missing()
  return output.parse(result)
}
