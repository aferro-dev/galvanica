import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { Geometry } from "@galvanica/schematic/geometry"
import type { TGraph } from "../../../circuit/inspect"
import { ObjectId } from "mongodb"
import { CIRCUIT_PREFIX, CircuitChangeEnum as Change } from "@galvanica/circuit/constants"
import { AppErrors } from "../../../common/error"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const CreateCircuit = async (owner: ObjectId, body: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const name = body.name ?? CIRCUIT_PREFIX + (await circuitDAL.count(owner) + 1)
  const circuit: TGraph = { name, components: [], connections: [] }
  for (const change of body.operations ?? []) {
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
        Object.assign(part.parameters, change.parameters)
        break
      }
      case Change.Remove: {
        const index = circuit.components.findIndex(item => item.reference === change.reference)
        if (index < 0) throw AppErrors.missing()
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
  const _id = new ObjectId()
  const result = { ...circuit, id: _id.toHexString(), layout: Geometry.arrange(circuit), updatedAt: new Date().toISOString() }
  signal?.throwIfAborted()
  await circuitDAL.create({ _id, owner, automaticName: body.name === undefined, current: result, folder: null, messages: [] })
  return output.parse(await OperatingPoint.advance({ owner, _id }, result, undefined, signal))
}
