import type { TElectricalState } from "../models/electricalState"
import { INTERACTION } from "../constants/interaction"
import type { TAnalysis } from "@galvanica/simulation/view"
import { ComponentDefinitions } from "@galvanica/component/constants"
import { InspectCircuit, type TGraph } from "../../circuit/inspect"
import { AppErrors } from "../../common/error"

export const NetlistCompiler = (() => {
  const directive = (g: TGraph, a: TAnalysis) => {
    switch (a.type) {
      case "op": return ".op"
      case "ac": {
        const points = Math.log10(a.stopFrequency / a.startFrequency) * a.pointsPerDecade
        if (points < 1) throw AppErrors.invalid("Use an increasing AC range")
        return `.ac dec ${a.pointsPerDecade} ${a.startFrequency} ${a.stopFrequency}`
      }
      case "tran":
        if (a.stop < a.step) throw AppErrors.invalid("Invalid transient step or duration")
        return `.tran ${a.step} ${a.stop} 0 ${a.step}`
      case "dc": {
        const source = g.components.find(p => p.reference === a.source)
        if (!source || source.component !== "voltage") throw AppErrors.invalid("Select an independent DC source")
        const count = (a.stop - a.start) / a.step
        if (!a.step || count < 1) throw AppErrors.invalid("Invalid DC step or range")
        return `.dc V_${a.source} ${a.start} ${a.stop} ${a.step}`
      }
    }
  }

  const devices = (g: TGraph, nodes: Record<string, string>, previous?: TElectricalState) => {
    const lines = ["Galvanica", ".options numdgt=15"]
    for (const { component: kind, parameters: p, reference: ref } of g.components) {
      const pins = ComponentDefinitions[kind].terminals.map(t => nodes[`${ref}.${t}`])
      const state = previous?.kinds[ref] === kind ? previous.states[ref] : undefined
      const elapsed = previous?.elapsedSeconds ?? 0
      const emit = (prefix: string, value: string | number) => lines.push(`${prefix}_${ref} ${pins.join(" ")} ${value}`)
      const model = (prefix: string, definition: string, initial = "") => {
        lines.push(`.model m_${ref} ${definition}`)
        emit(prefix, `m_${ref}${initial}`)
      }
      switch (kind) {
        case "ground": break
        case "resistor": emit("R", p.resistance); break
        case "capacitor":
          emit("C", state ? `${p.capacitance} IC=${state.voltages["1"] - state.voltages["2"]}` : p.capacitance)
          break
        case "inductor":
          emit("L", state ? `${p.inductance} IC=${state.current}` : p.inductance)
          break
        case "button":
        case "switch": break
        case "led":
        case "diode":
          model("D", kind === "led" ? "D(IS=1e-20 N=1.8 RS=5)" : "D(IS=1e-14 N=1)",
            state ? ` IC=${state.voltages.A - state.voltages.K}` : "")
          break
        case "voltage": {
          let value = `DC ${p.dc}`
          if (p.ac !== undefined) value += ` AC ${p.ac}`
          if (p.frequency) {
            const phase = elapsed * p.frequency % 1 * INTERACTION.degreesPerCycle
            value += ` SIN(${p.dc} ${p.amplitude} ${p.frequency}${phase ? ` 0 0 ${phase}` : ""})`
          }
          if (p.period) {
            const edge = Math.min(p.width, p.period - p.width) / 100
            value += ` PULSE(${p.dc} ${p.pulseHigh} ${-(elapsed % p.period)} ${edge} ${edge} ${p.width} ${p.period})`
          }
          emit("V", value)
          break
        }
        case "pnp":
          model("Q", `PNP(BF=${p.beta})`, state
            ? ` IC=${state.voltages.B - state.voltages.E},${state.voltages.C - state.voltages.E}` : "")
          break
      }
    }
    return lines
  }

  const compile = (g: TGraph, a: TAnalysis) => {
    const { nodes, issues } = InspectCircuit(g)
    if (issues.length) throw AppErrors.invalid(issues.join(", "))
    return [...devices(g, nodes), directive(g, a), ".end", ""].join("\n")
  }

  return { compile, devices }
})()
