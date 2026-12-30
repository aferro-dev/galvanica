import type { ObjectId } from "mongodb"
import { simulationDAL } from "../../../initDB"
import { AppErrors } from "../../../common/error"
import { output, type TInput, type TOutput } from "./schema"

export const ReadResults = async (owner: ObjectId, { id, ...query }: TInput): Promise<TOutput> => {
  const { data } = await simulationDAL.results(owner, id)
  const signals = query.signal === undefined ? data.signals : data.signals.filter(s => s.name === query.signal)
  if (query.signal !== undefined && !signals.length) throw AppErrors.missing()
  const result = { axis: data.axis, signals }
  return output.parse(result)
}
