import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { Geometry } from "@galvanica/schematic/geometry"
import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const AddComponent = async (owner: ObjectId, { id, ...body }: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(id) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const circuit = document.current
  circuit.components.push(body)
  circuit.layout = Geometry.arrange(circuit, circuit.layout)
  circuit.updatedAt = new Date().toISOString()
  const placement = circuit.layout.placements[circuit.components.length - 1]
  signal?.throwIfAborted()
  const write = await circuitDAL.addComponent(key, body, placement, circuit.updatedAt)
  if (!write.matchedCount) throw AppErrors.conflict()
  return output.parse(await OperatingPoint.advance(key, circuit, document.electrical, signal))
}
