import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { Geometry } from "@galvanica/schematic/geometry"
import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const RemoveComponent = async (owner: ObjectId, params: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(params.id) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const circuit = document.current
  const index = circuit.components.findIndex(item => item.reference === params.componentId)
  if (index < 0) throw AppErrors.missing()
  circuit.components.splice(index, 1)
  circuit.connections = circuit.connections.filter(({ from, to }) =>
    from.component !== params.componentId && to.component !== params.componentId)
  circuit.layout = Geometry.arrange(circuit, circuit.layout)
  circuit.updatedAt = new Date().toISOString()
  signal?.throwIfAborted()
  const write = await circuitDAL.updateGraph(key, circuit)
  if (!write.matchedCount) throw AppErrors.conflict()
  return output.parse(await OperatingPoint.advance(key, circuit, document.electrical, signal))
}
