import type { Ref } from "react"
import type { TCircuit } from "@galvanica/circuit/view"
import { Geometry } from "@galvanica/schematic/geometry"
import { SYMBOLS } from "@galvanica/schematic/constants"
import { usePushButton } from "./usePushButton"
import { useComponentDrag } from "./useComponentDrag"
import type { TEditorChanges } from "./useEditorChanges"
import type { TEditorSelection } from "./useEditorSelection"
import type { TWiring } from "./useWiring"

type TProps = {
  graph: TCircuit
  drawingRef: Ref<SVGSVGElement>
  selection: TEditorSelection
  changes: TEditorChanges
  wiring: TWiring
}

export const EditorCanvas = ({ graph, drawingRef, selection, changes, wiring }: TProps) => {
  const button = usePushButton(graph, changes)
  const { scene, viewBox, capture, handlers } = useComponentDrag(button.displayed, selection, changes)
  const { edge, reference, pin, clear } = selection
  return <div className="canvas" onPointerDownCapture={capture} onClick={clear}>
    <svg aria-label={graph.name} ref={drawingRef} width="100%" height="100%" viewBox={viewBox}>
      {scene.wires.map(w => <g key={w.id} className="connection" data-selected={edge === w.id} onClick={wiring.wireClick(w.id)}>
        <path d={w.path} /><path d={w.path} stroke="transparent" strokeWidth="12" />
      </g>)}
      {scene.parts.map((p, index) => <g key={p.reference} className="part" data-selected={reference === p.reference}
        role="button" tabIndex={changes.locked ? -1 : 0} aria-disabled={changes.locked} aria-haspopup="dialog"
        aria-label={p.reference} {...handlers(graph.layout.placements[index])}>
        <rect x={p.x - 30} y={p.y - 30} width="60" height="60" fill="transparent" stroke="none" />
        {p.light.map(ring => <circle key={ring.radius} cx={p.x} cy={p.y} r={ring.radius}
          fill="#ff3425" opacity={ring.opacity} stroke="none" />)}
        <path className={p.light.length ? "lit" : undefined} transform={`translate(${p.x} ${p.y}) rotate(${p.rotation})`} d={button.pressed === p.reference ? SYMBOLS.pressedButton.path : p.path} />
        <text x={p.tx} y={p.ty} textAnchor={p.anchor}>{p.reference}<tspan x={p.tx} dy="16">{p.label}</tspan></text>
      </g>)}
      {scene.parts.map((p, index) => graph.components[index].component === "button" &&
        <g key={p.reference} role="button" aria-label={p.reference} aria-disabled={changes.locked}
          tabIndex={changes.locked ? -1 : 0} {...button.handlers(p.reference)}>
          <rect x={p.x - 26} y={p.y - 26} width="52" height="52" fill="transparent" stroke="none" />
        </g>)}
      {scene.pins.map(p => <g key={Geometry.key(p)} className="pin" aria-label={Geometry.key(p)}
        data-selected={pin && Geometry.key(pin) === Geometry.key(p)} onClick={wiring.pinClick(p)}>
        <title>{Geometry.key(p)}</title>
        <circle cx={p.x} cy={p.y} r="11" fill="transparent" stroke="none" />
        <circle cx={p.x} cy={p.y} r="4" />
      </g>)}
    </svg>
  </div>
}
