import type { TCircuit } from "@galvanica/circuit/view"
import { GalvanicaButton } from "@/components/galvanica"
import type { TEditorChanges } from "./useEditorChanges"
import { useComponentPalette } from "./useComponentPalette"

export const ComponentPalette = ({ graph, commit }: { graph: TCircuit, commit: TEditorChanges["commit"] }) => {
  const items = useComponentPalette(graph, commit)
  return <div className="part-menu">
    {items.map(({ kind, onClick }) => <GalvanicaButton variant="ghost" key={kind} onClick={onClick}>{kind}</GalvanicaButton>)}
  </div>
}
