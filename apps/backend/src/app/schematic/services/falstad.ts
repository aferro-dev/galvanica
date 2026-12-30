import type { TStoredCircuit, TComponent } from "@galvanica/circuit/view"
import { ComponentDefinitions, SwitchStateEnum } from "@galvanica/component/constants"
import { Geometry } from "@galvanica/schematic/geometry"
import { TURN } from "@galvanica/schematic/constants"
import { FALSTAD as F } from "../constants/falstad"

export const Falstad = (() => {
  const voltage = (p: TComponent["parameters"]) => {
    if (p.frequency !== undefined) return `0 1 ${p.frequency} ${p.amplitude} ${p.dc} 0 0.5`
    if (p.period !== undefined) return `4 5 ${1 / p.period} ${p.pulseHigh - p.dc} ${p.dc} 0 ${p.width / p.period}`
    return `0 0 0 ${p.dc} 0 0 0.5`
  }

  const serialize = (graph: TStoredCircuit) => {
    const lines = [F.header]
    const posts = new Map<string, string>()
    const occupied = new Set<string>()
    const wire = (a: string, b: string) => lines.push(`w ${a} ${b} 0`)
    const { x, y } = Geometry.scene({ ...graph, states: null })
    graph.components.forEach(({ reference, component, parameters: p }, index) => {
      const placement = graph.layout.placements[index]
      let cx = Math.round((placement.x - x) / F.gridPx)
      const cy = Math.round((placement.y - y) / F.gridPx)
      const point = (dx: number, dy: number) => `${(cx + dx) * F.gridPx} ${(cy + dy) * F.gridPx}`
      const span = F.halfLengthSteps
      const overlaps = () => {
        for (let i = -span; i <= span; i++) {
          for (let j = -span; j <= span; j++) if (occupied.has(point(i, j))) return true
        }
        return false
      }
      while (overlaps()) cx++
      const map = (...pins: string[]) => {
        ComponentDefinitions[component].terminals.forEach((terminal, i) => {
          posts.set(Geometry.key({ component: reference, terminal }), pins[i])
          occupied.add(pins[i])
        })
      }
      const axis = (length: number) => {
        let dx = component === "ground" ? 0 : length, dy = component === "ground" ? length : 0
        for (let angle = 0; angle < placement.rotation; angle += TURN) [dx, dy] = [-dy, dx]
        return point(dx, dy)
      }
      const a = axis(-span), b = axis(span)
      const pair = (kind: string, values: string, reverse = false) => {
        map(a, b)
        lines.push(`${kind} ${reverse ? b : a} ${reverse ? a : b} ${values}`)
      }
      if (component === "voltage" && p.ac !== undefined) {
        const unit = ComponentDefinitions[component].parameters.ac.unit
        lines.push(`x ${point(1, -2)} ${point(span, -2)} 0 ${F.labelSizePx} ${reference} AC ${p.ac} ${unit}`)
      }
      switch (component) {
        case "ground":
          map(a)
          lines.push(`g ${a} ${axis(0)} 0 0`)
          break
        case "resistor": pair("r", `0 ${p.resistance}`); break
        case "capacitor": pair("c", `0 ${p.capacitance} 0 0`); break
        case "inductor": pair("l", `0 ${p.inductance} 0`); break
        case "led": pair("162", "0 2.1024259 1 0 0 0.01"); break
        case "diode": pair("d", "0"); break
        case "voltage": pair("v", voltage(p), true); break
        case "button": pair("s", "0 1 true"); break
        case "switch": pair("s", `0 ${p.closed === SwitchStateEnum.On ? 0 : 1} false`); break
        case "pnp": {
          const base = point(-F.transistorSpanSteps, 0)
          lines.push(`t ${base} ${point(1, 0)} 0 -1 0 0 ${p.beta}`)
          map(point(1, 1), base, point(1, -1))
          break
        }
      }
    })
    for (const { from, to } of graph.connections) wire(posts.get(Geometry.key(from))!, posts.get(Geometry.key(to))!)
    return lines.join("\n") + "\n"
  }
  return { serialize }
})()
