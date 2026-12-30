import type { ObjectId } from "mongodb"
import { verificationDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const ReadVerification = async (owner: ObjectId, params: TInput): Promise<TOutput> => {
  const result = await verificationDAL.read(owner, params.id)
  return output.parse(result)
}
