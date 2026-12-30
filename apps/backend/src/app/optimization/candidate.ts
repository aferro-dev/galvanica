import type { TStoredCircuit } from "@galvanica/circuit/view"
import type { TOptimization } from "@galvanica/optimization/view"
import { AppErrors } from "../common/error"

export const Candidate = (circuit: TStoredCircuit, search: Pick<TOptimization, "parameters">, values: number[]) => {
  const copy = structuredClone(circuit)
  search.parameters.forEach(({ component, parameter }, i) => {
    const part = copy.components.find(item => item.reference === component)
    if (!part) throw AppErrors.missing()
    part.parameters[parameter] = values[i]
  })
  return copy
}
