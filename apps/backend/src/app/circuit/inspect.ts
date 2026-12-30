import { ComponentDefinitions, SwitchStateEnum } from "@galvanica/component/constants"
import type { TCircuit, TComponent, TPin } from "@galvanica/circuit/view"
import { AppErrors } from "../common/error"

export type TGraph = Pick<TCircuit, "components" | "connections" | "name">
export const InspectCircuit = (() => {
  const pinKey = (pin: TPin) => `${pin.component}.${pin.terminal}`

  const checkPart = (part: TComponent) => {
    const params = ComponentDefinitions[part.component].parameters
    for (const [name, rule] of Object.entries(params)) {
      if (rule.required && !Object.hasOwn(part.parameters, name)) throw AppErrors.invalid(`${part.reference} requires ${name}`)
    }
    for (const [name, value] of Object.entries(part.parameters)) {
      if (!Object.hasOwn(params, name) || value < params[name].minimum || value > params[name].maximum)
        throw AppErrors.invalid(`Invalid ${part.reference}.${name}`)
    }
    const { amplitude, frequency, pulseHigh, period, width } = part.parameters
    if ((amplitude === undefined) !== (frequency === undefined)) throw AppErrors.invalid("Supply amplitude and frequency together")
    if ([pulseHigh, period, width].some(v => v !== undefined) &&
      (pulseHigh === undefined || !period || !width || width >= period || frequency !== undefined))
      throw AppErrors.invalid("Specify pulseHigh, width and a longer period without a sine wave")
  }

  const inspect = (g: TGraph, pressedButton?: string) => {
    const pins = new Map<string, string>()
    const connected = new Set<string>()
    const refs = new Set<string>()
    const edges = new Set<string>()
    const ids = new Set<string>()
    const issues: string[] = []
    for (const part of g.components) {
      const ref = part.reference.toLowerCase()
      if (refs.has(ref)) throw AppErrors.invalid("Duplicate component reference")
      refs.add(ref)
      checkPart(part)
      for (const terminal of ComponentDefinitions[part.component].terminals) {
        const key = pinKey({ component: part.reference, terminal })
        pins.set(key, part.component === "ground" ? "0" : key)
      }
    }
    const root = (key: string): string => {
      const next = pins.get(key)
      if (!next) throw AppErrors.invalid(`Unknown terminal ${key}`)
      return next === "0" || next === key ? next : root(next)
    }
    for (const { id, from, to } of g.connections) {
      const a = pinKey(from), b = pinKey(to)
      const edge = [a, b].sort().join(":")
      if (a === b || edges.has(edge) || ids.has(id)) throw AppErrors.invalid("Duplicate or self connection")
      ids.add(id)
      edges.add(edge)
      connected.add(a)
      connected.add(b)
      const [first, second] = [root(a), root(b)].sort()
      if (first !== second) pins.set(second, first)
    }
    for (const part of g.components) {
      const closed = part.component === "button" ? part.reference === pressedButton
        : part.component === "switch" && part.parameters.closed === SwitchStateEnum.On
      if (!closed) continue
      const [first, second] = ComponentDefinitions[part.component].terminals.map(t => root(`${part.reference}.${t}`)).sort()
      if (first !== second) pins.set(second, first)
    }
    if (![...pins.values()].includes("0")) issues.push("Missing ground")
    if (g.components.every(p => p.component === "ground")) issues.push("Missing electrical components")
    const nodes: Record<string, string> = {}
    const names = new Map([["0", "0"]])
    for (const pin of [...pins.keys()].sort()) {
      if (!connected.has(pin)) issues.push(`Open terminal ${pin}`)
      const net = root(pin)
      if (!names.has(net)) names.set(net, `n${names.size}`)
      nodes[pin] = names.get(net)!
    }
    const reachable = new Set(["0"])
    const groups = g.components.map(p => ComponentDefinitions[p.component].terminals.map(t => nodes[`${p.reference}.${t}`]))
    const paths = groups.filter((_, i) => g.components[i].component !== "switch" && g.components[i].component !== "button")
    for (const _ of paths) for (const group of paths)
      if (group.some(n => reachable.has(n))) group.forEach(n => reachable.add(n))
    if (Object.values(nodes).some(n => !reachable.has(n))) issues.push("Disconnected network")
    g.components.forEach((p, i) => {
      if (p.component === "voltage" && groups[i][0] === groups[i][1]) issues.push(`Shorted voltage source ${p.reference}`)
    })
    return { valid: !issues.length, issues, nodes }
  }

  return inspect
})()
