import { useState } from "react"
import type { TCircuit, TPin } from "@galvanica/circuit/view"

type TSelection = {
  palette?: true
  netlist?: true
  failed?: true
  pin?: TPin
  reference?: string
  edge?: string
}

export const useEditorSelection = (graph: TCircuit) => {
  const [selection, select] = useState<TSelection>({})
  const clear = () => select({})
  const togglePalette = () => select(selection.palette ? {} : { palette: true })
  const toggleNetlist = () => select(selection.netlist ? {} : { netlist: true })
  const selectPart = (reference: string) => select({ reference })
  const selectWire = (edge: string) => select({ edge })
  const selectPin = (pin: TPin) => select({ pin })
  const fail = () => select({ failed: true })
  const part = graph.components.find(p => p.reference === selection.reference)
  const placement = graph.layout.placements.find(p => p.reference === selection.reference)
  const connection = graph.connections.find(c => c.id === selection.edge)

  return {
    ...selection, part, placement, connection, clear, togglePalette, toggleNetlist,
    selectPart, selectWire, selectPin, fail
  }
}

export type TEditorSelection = ReturnType<typeof useEditorSelection>
