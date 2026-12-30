import type { ReactNode, Ref } from "react"
import type { TCircuit } from "@galvanica/circuit/view"
import { ErrorBoundary } from "@/components/ErrorBoundary"
import { ComponentPalette } from "./ComponentPalette"
import { ComponentParameters } from "./ComponentParameters"
import { EditorCanvas } from "./EditorCanvas"
import { EditorToolbar } from "./EditorToolbar"
import { Netlist } from "./Netlist"
import { useEditorChanges } from "./useEditorChanges"
import { useEditorSelection } from "./useEditorSelection"
import { useWiring } from "./useWiring"

type TProps = {
  readOnly: boolean
  graph: TCircuit
  drawingRef: Ref<SVGSVGElement>
  children: ReactNode
}

export const Editor = ({ graph, drawingRef, children, readOnly }: TProps) => {
  const selection = useEditorSelection(graph)
  const changes = useEditorChanges(graph.id, readOnly, selection)
  const wiring = useWiring(graph, selection, changes)
  const { part, placement, palette, netlist, clear } = selection

  return <div className="drawing" data-readonly={readOnly}>
    <EditorToolbar name={graph.name} selection={selection} changes={changes} disconnect={wiring.disconnect}>
      {children}
    </EditorToolbar>
    {part && placement && !readOnly && <ErrorBoundary key={part.reference}>
      <ComponentParameters id={graph.id} part={part} placement={placement} changes={changes} close={clear} />
    </ErrorBoundary>}
    {palette && !readOnly && <ComponentPalette graph={graph} commit={changes.commit} />}
    {netlist && <ErrorBoundary><div className="part-menu"><Netlist id={graph.id} /></div></ErrorBoundary>}
    <EditorCanvas graph={graph} drawingRef={drawingRef} selection={selection} changes={changes} wiring={wiring} />
  </div>
}
