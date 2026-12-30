import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const Connect = async (owner: ObjectId, { id, ...body }: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(id) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const circuit = document.current
  const { from, to, connectionId } = body
  const wire = { id: connectionId ?? new ObjectId().toHexString(), from, to }
  circuit.connections.push(wire)
  circuit.updatedAt = new Date().toISOString()
  signal?.throwIfAborted()
  const write = await circuitDAL.connect(key, wire, circuit.updatedAt)
  if (!write.matchedCount) throw AppErrors.conflict()
  return output.parse(await OperatingPoint.advance(key, circuit, document.electrical, signal))
}
