import type { ObjectId } from "mongodb"
import { MetricEnum } from "@galvanica/measurement/constants"
import { output, type TInput, type TOutput } from "./schema"

export const ListMeasurements = async (owner: ObjectId, _input: TInput): Promise<TOutput> => {
  const result = Object.values(MetricEnum)
  return output.parse(result)
}
