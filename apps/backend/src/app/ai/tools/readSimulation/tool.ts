import type { ObjectId } from "mongodb"
import { simulationDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const ReadSimulation = async (owner: ObjectId, params: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const result = signal ? await simulationDAL.wait(owner, params.id, signal) : await simulationDAL.read(owner, params.id)
  return output.parse(result)
}
