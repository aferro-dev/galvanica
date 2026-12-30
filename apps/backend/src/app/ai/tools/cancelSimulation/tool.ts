import type { ObjectId } from "mongodb"
import { simulationDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const CancelSimulation = async (owner: ObjectId, params: TInput): Promise<TOutput> => {
  const result = await simulationDAL.cancel(owner, params.id)
  return output.parse(result)
}
