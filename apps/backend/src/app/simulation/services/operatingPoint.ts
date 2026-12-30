import type { ObjectId } from "mongodb"
import type { TCircuitSnapshot, TElectricalState } from "../models/electricalState"
import { INTERACTION } from "../constants/interaction"
import { circuitDAL } from "../../initDB"
import type { TCircuit, TComponent, TStoredCircuit } from "@galvanica/circuit/view"
import { ComponentDefinitions } from "@galvanica/component/constants"
import { InspectCircuit } from "../../circuit/inspect"
import { AppErrors } from "../../common/error"
import { LED_FULL_CURRENT_AMPS } from "../constants/ledFullCurrentAmps"
import { NetlistCompiler } from "./compiler"
import { SimulationRunner } from "./runner"

export const OperatingPoint = (() => {
  const probe = (part: TComponent, transient: boolean) => {
    const ref = part.reference.toLowerCase()
    switch (part.component) {
      case "led":
      case "diode": return `@d_${ref}[id]`
      case "pnp": return `@q_${ref}[ic]`
      case "resistor": return `@r_${ref}[i]`
      case "capacitor": return transient ? `@c_${ref}[i]` : null
      case "inductor": return `l_${ref}`
      case "voltage": return `v_${ref}`
      default: return null
    }
  }

  const simulate = async (graph: TStoredCircuit, previous: TElectricalState | undefined, signal = new AbortController().signal, pressedButton?: string): Promise<TElectricalState> => {
    const retained = graph.components.filter(part => previous?.kinds[part.reference] === part.component)
    const memory = retained.length ? previous : undefined
    const elapsedSeconds = memory?.elapsedSeconds ?? 0
    const transient = memory !== undefined || graph.components.some(part => part.component === "capacitor" || part.component === "inductor")
    try {
      const { valid, nodes } = InspectCircuit(graph, pressedButton)
      if (valid) {
        const saves = graph.components.map(part => probe(part, transient)).filter(name => name?.startsWith("@"))
        const directive = transient ? `.tran ${INTERACTION.stepSeconds} ${INTERACTION.durationSeconds} uic` : ".op"
        const netlist = [...NetlistCompiler.devices(graph, nodes, memory), ".save all", ...saves.map(name => `.save ${name}`), directive, ".end", ""].join("\n")
        const data = await SimulationRunner.withSimulator(signal, !transient, run => run(netlist))
        const readings = new Map(data.signals.map(s => [s.name, s.values.at(-1)]))
        const read = (key: string) => {
          const value = readings.get(key)
          if (value === undefined) throw AppErrors.invalid("Missing circuit signal")
          return value
        }
        const states = Object.fromEntries(graph.components.map(part => {
          const voltages = Object.fromEntries(ComponentDefinitions[part.component].terminals.map(terminal => {
            const node = nodes[`${part.reference}.${terminal}`]
            return [terminal, node === "0" ? 0 : read(`v(${node})`)]
          }))
          const name = probe(part, transient)
          const current = name ? read(`i(${name})`) : part.component === "capacitor" ? 0 : null
          const brightness = part.component === "led" && current !== null && current > 0
            ? Math.round(100 * Math.sqrt(Math.min(1, current / LED_FULL_CURRENT_AMPS))) / 100 : 0
          return [part.reference, { voltages, current, brightness }]
        }))
        return {
          valid: true, states, elapsedSeconds: transient ? elapsedSeconds + INTERACTION.durationSeconds : 0,
          kinds: Object.fromEntries(graph.components.map(part => [part.reference, part.component]))
        }
      }
    } catch (error) {
      signal.throwIfAborted()
      AppErrors.from(error)
    }
    return {
      valid: false, elapsedSeconds,
      kinds: Object.fromEntries(retained.map(part => [part.reference, part.component])),
      states: Object.fromEntries(retained.map(part => [part.reference, previous!.states[part.reference]]))
    }
  }

  type TKey = { owner: ObjectId, _id: ObjectId }

  const advance = async (key: TKey, graph: TStoredCircuit, previous?: TElectricalState, signal = new AbortController().signal): Promise<TCircuit> => {
    signal.throwIfAborted()
    const electrical = await simulate(graph, previous, signal)
    signal.throwIfAborted()
    await circuitDAL.updateElectrical({ ...key, "current.updatedAt": graph.updatedAt }, electrical)
    return { ...graph, states: electrical.valid ? electrical.states : null }
  }

  const read = async (key: TKey, { current, electrical, electricalPending }: TCircuitSnapshot, signal?: AbortSignal): Promise<TCircuit> => {
    if (!electrical || electricalPending) return advance(key, current, electrical, signal)
    return { ...current, states: electrical.valid ? electrical.states : null }
  }

  return { simulate, advance, read }
})()
