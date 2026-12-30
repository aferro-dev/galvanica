import type { TCircuit, TStoredCircuit } from "@galvanica/circuit/view"
import type { TComponentName } from "@galvanica/component/constants"

export type TElectricalState = {
  elapsedSeconds: number
  kinds: Record<string, TComponentName>
  states: NonNullable<TCircuit["states"]>
  valid: boolean
}

export type TCircuitSnapshot = {
  current: TStoredCircuit
  electrical?: TElectricalState
  electricalPending?: boolean
}
