import { useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react"
import type { TCircuit } from "@galvanica/circuit/view"
import { Geometry } from "@galvanica/schematic/geometry"
import type { TPlacement } from "@galvanica/schematic/view/layout"
import type { TEditorChanges } from "./useEditorChanges"
import type { TEditorSelection } from "./useEditorSelection"

type TDrag = {
  pointerId: number
  x: number
  y: number
  original: TPlacement
  preview: TPlacement
  viewBox: string
}

export const useComponentDrag = (graph: TCircuit, selection: TEditorSelection, changes: TEditorChanges) => {
  const [drag, setDrag] = useState<TDrag>()
  const scene = Geometry.scene(graph, drag?.preview)
  const viewBox = drag?.viewBox ?? `${scene.x} ${scene.y} ${scene.width} ${scene.height}`
  const point = (event: PointerEvent<SVGGElement>) =>
    new DOMPoint(event.clientX, event.clientY).matrixTransform(event.currentTarget.getScreenCTM()!.inverse())
  const cancel = () => setDrag(undefined)
  const capture = (event: PointerEvent) => {
    if (!event.isPrimary) cancel()
  }
  const start = (original: TPlacement) => (event: PointerEvent<SVGGElement>) => {
    if (changes.locked || drag || !event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const { x, y } = point(event)
    selection.clear()
    setDrag({ x, y, pointerId: event.pointerId, original, preview: original, viewBox })
  }
  const move = (event: PointerEvent<SVGGElement>) => {
    if (!drag || changes.locked || event.pointerId !== drag.pointerId) return
    const { x, y } = point(event)
    setDrag({ ...drag, preview: { ...drag.original,
      x: drag.original.x + Geometry.snap(x - drag.x), y: drag.original.y + Geometry.snap(y - drag.y)
    } })
  }
  const release = async (event: PointerEvent<SVGGElement>) => {
    if (!drag || changes.locked || event.pointerId !== drag.pointerId) return
    const { original, preview } = drag
    if (original.x === preview.x && original.y === preview.y) {
      cancel()
      selection.selectPart(original.reference)
    } else {
      await changes.place(preview)
      cancel()
    }
  }
  const activate = (reference: string) => (event: KeyboardEvent) => {
    if (changes.locked || (event.key !== "Enter" && event.key !== " ")) return
    event.preventDefault()
    selection.selectPart(reference)
  }
  const stop = (event: MouseEvent) => event.stopPropagation()
  const handlers = (placement: TPlacement) => ({
    onKeyDown: activate(placement.reference),
    onPointerDown: start(placement),
    onPointerMove: move,
    onPointerUp: release,
    onPointerCancel: cancel,
    onClick: stop
  })
  return { scene, viewBox, capture, handlers }
}
