import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { Geometry } from "@galvanica/schematic/geometry"
import { ObjectId } from "mongodb"
import { CircuitChangeEnum as Change } from "@galvanica/circuit/constants"
import { AppErrors } from "../../../common/error"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const EditCircuit = async (owner: ObjectId, { id, ...body }: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(id) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const circuit = document.current
  const transitions: (typeof circuit)[] = []
  let switched = false
  let memory = document.electrical
  for (const change of body.operations) {
    switch (change.type) {
      case Change.Add: {
        const { reference, component, parameters } = change
        circuit.components.push({ reference, component, parameters })
        break
      }
      case Change.Update: {
        const part = circuit.components.find(item => item.reference === change.reference)
        if (!part) throw AppErrors.missing()
        if (part.component === "button" && Object.keys(change.parameters).length) throw AppErrors.invalid("Invalid button parameter")
        if (part.component === "switch" && Object.keys(change.parameters).some(name => name !== "closed"))
          throw AppErrors.invalid("Invalid switch parameter")
        if (part.component === "switch" && change.parameters.closed !== undefined && change.parameters.closed !== part.parameters.closed) {
          if (switched) transitions.push(structuredClone(circuit))
          switched = true
        }
        Object.assign(part.parameters, change.parameters)
        break
      }
      case Change.Remove: {
        const index = circuit.components.findIndex(item => item.reference === change.reference)
        if (index < 0) throw AppErrors.missing()
        if (memory) {
          delete memory.kinds[change.reference]
          delete memory.states[change.reference]
        }
        circuit.components.splice(index, 1)
        circuit.connections = circuit.connections.filter(({ from, to }) =>
          from.component !== change.reference && to.component !== change.reference)
        break
      }
      case Change.Connect:
        circuit.connections.push({ id: change.id ?? new ObjectId().toHexString(), from: change.from, to: change.to })
        break
      case Change.Disconnect: {
        const index = circuit.connections.findIndex(wire => wire.id === change.connectionId)
        if (index < 0) throw AppErrors.missing()
        circuit.connections.splice(index, 1)
      }
    }
  }
  circuit.layout = Geometry.arrange(circuit, circuit.layout)
  circuit.updatedAt = new Date().toISOString()
  signal?.throwIfAborted()
  const suggestedName = document.automaticName ? body.suggestedName : undefined
  if (suggestedName !== undefined) circuit.name = suggestedName
  const write = suggestedName !== undefined
    ? await circuitDAL.replaceCircuit({ ...key, automaticName: true }, circuit)
    : await circuitDAL.updateGraph(key, circuit)
  if (!write.matchedCount) throw AppErrors.conflict()
  for (const transition of transitions) memory = await OperatingPoint.simulate(transition, memory, signal)
  return output.parse(await OperatingPoint.advance(key, circuit, memory, signal))
}
