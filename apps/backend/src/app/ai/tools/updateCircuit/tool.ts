import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { Geometry } from "@galvanica/schematic/geometry"
import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const UpdateCircuit = async (owner: ObjectId, { id, ...body }: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(id) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const current = document.current
  const result = { ...current, ...body }
  result.layout = Geometry.arrange(result, result.layout)
  result.updatedAt = new Date().toISOString()
  signal?.throwIfAborted()
  const write = await circuitDAL.replaceCircuit(key, result)
  if (!write.matchedCount) throw AppErrors.conflict()
  return output.parse(await OperatingPoint.advance(key, result, document.electrical, signal))
}
