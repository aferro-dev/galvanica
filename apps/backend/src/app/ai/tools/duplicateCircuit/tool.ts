import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const DuplicateCircuit = async (owner: ObjectId, { id, ...body }: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(id) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const graph = document.current
  const _id = new ObjectId()
  const result = { ...graph, id: _id.toHexString(), name: body.name, updatedAt: new Date().toISOString() }
  signal?.throwIfAborted()
  await circuitDAL.create({ _id, owner, current: result, folder: null, messages: [] })
  return output.parse(await OperatingPoint.advance({ owner, _id }, result, undefined, signal))
}
