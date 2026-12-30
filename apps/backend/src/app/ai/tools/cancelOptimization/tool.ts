import type { ObjectId } from "mongodb"
import { optimizationDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const CancelOptimization = async (owner: ObjectId, params: TInput): Promise<TOutput> => {
  const result = await optimizationDAL.cancel(owner, params.id)
  return output.parse(result)
}
