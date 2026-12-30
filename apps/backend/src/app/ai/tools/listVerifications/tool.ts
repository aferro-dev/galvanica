import type { ObjectId } from "mongodb"
import { verificationDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const ListVerifications = async (owner: ObjectId, query: TInput): Promise<TOutput> => {
  const result = await verificationDAL.list(owner, query)
  return output.parse(result)
}
