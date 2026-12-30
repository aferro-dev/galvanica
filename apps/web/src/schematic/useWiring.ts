import type { MouseEvent } from "react"
import { connectEndpoint, disconnectEndpoint } from "@galvanica/circuit/action"
import type { TCircuit, TPin } from "@galvanica/circuit/view"
import { ApiClient } from "@galvanica/common/hooks"
import { Geometry } from "@galvanica/schematic/geometry"
import type { TEditorChanges } from "./useEditorChanges"
import type { TEditorSelection } from "./useEditorSelection"

export const useWiring = (graph: TCircuit, selection: TEditorSelection, changes: TEditorChanges) => {
  const { pin, connection, selectPin, selectWire, clear } = selection
  const { id } = graph
  const wireClick = (edge: string) => (event: MouseEvent) => {
    event.stopPropagation()
    if (!changes.locked) selectWire(edge)
  }
  const pinClick = ({ component, terminal }: TPin) => (event: MouseEvent) => {
    event.stopPropagation()
    if (changes.locked) return
    const to = { component, terminal }
    if (!pin) return selectPin(to)
    if (Geometry.key(pin) === Geometry.key(to)) return clear()
    const existing = graph.connections.find(c => [c.from, c.to].every(p =>
      Geometry.key(p) === Geometry.key(pin) || Geometry.key(p) === Geometry.key(to)))
    if (existing) return selectWire(existing.id)
    return changes.commit(() => ApiClient.call(connectEndpoint, { params: { id }, body: { from: pin, to }, query: {} }))
  }
  const disconnect = () => {
    if (!connection) return
    return changes.commit(() => ApiClient.call(disconnectEndpoint, {
      params: { id, connectionId: connection.id }, body: {}, query: {}
    }))
  }
  return { wireClick, pinClick, disconnect }
}

export type TWiring = ReturnType<typeof useWiring>
