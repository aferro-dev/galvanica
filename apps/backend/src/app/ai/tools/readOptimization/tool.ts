import type { ObjectId } from "mongodb"
import { optimizationDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const ReadOptimization = async (owner: ObjectId, params: TInput): Promise<TOutput> => {
  const result = await optimizationDAL.read(owner, params.id)
  return output.parse(result)
}
