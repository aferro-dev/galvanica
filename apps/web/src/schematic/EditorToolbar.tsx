import type { ReactNode } from "react"
import { FileCode, Plus, Trash2, X } from "lucide-react"
import { Geometry } from "@galvanica/schematic/geometry"
import { GalvanicaIconButton, GalvanicaSpinner } from "@/components/galvanica"
import { Recovery } from "@/components/ErrorBoundary"
import type { TEditorChanges } from "./useEditorChanges"
import type { TEditorSelection } from "./useEditorSelection"

type TProps = {
  name: string
  selection: TEditorSelection
  changes: TEditorChanges
  disconnect: () => void
  children: ReactNode
}

export const EditorToolbar = ({ name, selection, changes, disconnect, children }: TProps) => {
  const { palette, pin, failed, connection, togglePalette, toggleNetlist } = selection
  return <div className="drawing-tools">
    <h2>{name}</h2>
    <GalvanicaIconButton icon={palette ? X : Plus} aria-label="Add component" disabled={changes.locked} variant="ghost"
      onClick={togglePalette} />
    <GalvanicaIconButton icon={FileCode} aria-label="Netlist" variant="ghost" onClick={toggleNetlist} />
    {changes.busy && <GalvanicaSpinner />}
    {pin && <span>{Geometry.key(pin)}</span>}
    {failed && <Recovery retry={changes.retry} />}
    {connection && <>
      <span>{Geometry.key(connection.from)} ↔ {Geometry.key(connection.to)}</span>
      <GalvanicaIconButton icon={Trash2} color="destructive" aria-label="Disconnect" disabled={changes.locked} onClick={disconnect} />
    </>}
    {children}
  </div>
}
