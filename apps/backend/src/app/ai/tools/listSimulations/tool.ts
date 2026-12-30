import type { ObjectId } from "mongodb"
import { simulationDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const ListSimulations = async (owner: ObjectId, query: TInput): Promise<TOutput> => {
  const result = await simulationDAL.list(owner, query)
  return output.parse(result)
}
