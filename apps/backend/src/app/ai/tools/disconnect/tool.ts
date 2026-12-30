import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const Disconnect = async (owner: ObjectId, params: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(params.id) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const circuit = document.current
  const index = circuit.connections.findIndex(wire => wire.id === params.connectionId)
  if (index < 0) throw AppErrors.missing()
  circuit.connections.splice(index, 1)
  circuit.updatedAt = new Date().toISOString()
  signal?.throwIfAborted()
  const write = await circuitDAL.updateConnections(key, circuit)
  if (!write.matchedCount) throw AppErrors.conflict()
  return output.parse(await OperatingPoint.advance(key, circuit, document.electrical, signal))
}
