import type { ObjectId } from "mongodb"
import { simulationDAL } from "../../../initDB"
import { MeasureSignal } from "../../../measurement/services/measure"
import { output, type TInput, type TOutput } from "./schema"

export const MeasureBatch = async (owner: ObjectId, body: TInput): Promise<TOutput> => {
  const { data } = await simulationDAL.results(owner, body.simulationId)
  const result = body.measurements.map(spec => MeasureSignal(data, spec))
  return output.parse(result)
}
