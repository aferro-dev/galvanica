import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const UpdateComponent = async (owner: ObjectId, { id, componentId, ...body }: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(id) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const circuit = document.current
  const part = circuit.components.find(item => item.reference === componentId)
  if (!part) throw AppErrors.missing()
  if (part.component === "button" && Object.keys(body.parameters).length) throw AppErrors.invalid("Invalid button parameter")
  if (part.component === "switch" && Object.keys(body.parameters).some(name => name !== "closed"))
    throw AppErrors.invalid("Invalid switch parameter")
  Object.assign(part.parameters, body.parameters)
  circuit.updatedAt = new Date().toISOString()
  signal?.throwIfAborted()
  const write = await circuitDAL.updateComponents(key, circuit)
  if (!write.matchedCount) throw AppErrors.conflict()
  if (part.component === "button") {
    const pressed = await OperatingPoint.simulate(circuit, document.electrical, signal, componentId)
    const released = await OperatingPoint.advance(key, circuit, pressed, signal)
    return output.parse({ ...released, pressedStates: pressed.valid ? pressed.states : null })
  }
  return output.parse(await OperatingPoint.advance(key, circuit, document.electrical, signal))
}
