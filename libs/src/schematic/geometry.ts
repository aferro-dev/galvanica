import type { TCircuit, TPin } from "../circuit/view"
import { ComponentDefinitions, SwitchStateEnum } from "../component/constants"
import type { TLayout, TPlacement } from "./view/layout"
import { GRID, LABEL_OFFSET, TALL_LABEL_OFFSET, MARGIN, PITCH, SYMBOLS, TURN } from "./constants"

export const Geometry = (() => {
  const key = (pin: TPin) => pin.component + "." + pin.terminal
  const snap = (value: number) => Math.round(value / GRID) * GRID
  const arrange = (graph: Pick<TCircuit, "components">, layout?: TLayout): TLayout => {
    const known = new Map(layout?.placements.map(p => [p.reference, p]))
    const columns = Math.ceil(Math.sqrt(graph.components.length))
    let index = 0
    const placements = graph.components.map(({ reference, component }): TPlacement => {
      const placed = known.get(reference)
      if (placed) return placed
      let x: number, y: number
      do {
        x = index % columns * PITCH
        y = Math.floor(index++ / columns) * PITCH
      } while (layout?.placements.some(p => Math.abs(p.x - x) < MARGIN && Math.abs(p.y - y) < MARGIN))
      return { reference, x, y, rotation: component === "voltage" ? TURN : 0 }
    })
    return { placements }
  }
  const scene = (graph: TCircuit, preview?: TPlacement) => {
    const parts = graph.components.map((part, index) => {
      const p = preview?.reference === part.reference ? preview : graph.layout.placements[index]
      const spec = ComponentDefinitions[part.component]
      const symbol = part.component === "switch" && part.parameters.closed === SwitchStateEnum.On
        ? SYMBOLS.closedSwitch : SYMBOLS[part.component]
      const pins = symbol.pins.map(([x, y], i) => {
        for (let angle = 0; angle < p.rotation; angle += TURN) [x, y] = [-y, x]
        return { x: p.x + x, y: p.y + y, component: p.reference, terminal: spec.terminals[i] }
      })
      const label = part.component === "switch" ? "" : Object.entries(part.parameters).map(([field, value]) => value + " " + spec.parameters[field].unit).join(" · ")
      const brightness = graph.states === null ? 0 : graph.states[part.reference].brightness
      const light = brightness > 0 ? [
        { radius: 32, opacity: brightness * 0.14 },
        { radius: 24, opacity: brightness * 0.25 },
        { radius: 16, opacity: 0.3 + brightness * 0.6 }
      ] : []
      return { ...p, light, pins, label, path: symbol.path, tx: p.x, ty: p.y - (pins.length > 2 || p.rotation || part.component === "ground" ? TALL_LABEL_OFFSET : LABEL_OFFSET), anchor: "middle" as const }
    })
    const pins = parts.flatMap(part => part.pins)
    const points = new Map(pins.map(pin => [key(pin), pin]))
    const wires = graph.connections.map(({ id, from, to }) => {
      const a = points.get(key(from))!, b = points.get(key(to))!
      return { id, path: `M${a.x} ${a.y}L${b.x} ${b.y}` }
    })
    const bounds = parts.length ? parts : [{ x: 0, y: 0 }]
    const xs = bounds.map(p => p.x), ys = bounds.map(p => p.y)
    const x = Math.min(...xs) - MARGIN, y = Math.min(...ys) - MARGIN
    const width = Math.max(...xs) + MARGIN - x, height = Math.max(...ys) + MARGIN - y
    return { parts, wires, pins, x, y, width, height }
  }
  return { scene, key, snap, arrange }
})()
