import type { ObjectId } from "mongodb"
import { simulationDAL } from "../../../initDB"
import { MeasureSignal } from "../../../measurement/services/measure"
import { output, type TInput, type TOutput } from "./schema"

export const Measure = async (owner: ObjectId, body: TInput): Promise<TOutput> => {
  const result = MeasureSignal((await simulationDAL.results(owner, body.simulationId)).data, body)
  return output.parse(result)
}
