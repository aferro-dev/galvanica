import type { ObjectId } from "mongodb"
import { simulationDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const ListSignals = async (owner: ObjectId, params: TInput): Promise<TOutput> => {
  const result = (await simulationDAL.results(owner, params.id)).data.signals
  return output.parse(result)
}
