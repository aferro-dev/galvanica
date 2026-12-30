import { useState } from "react"
import { ApiClient } from "@galvanica/common/hooks"
import { readLibraryEndpoint, readCircuitEndpoint, type TCircuit } from "@galvanica/circuit/view"
import { setLayoutEndpoint } from "@galvanica/schematic/action"
import type { TPlacement } from "@galvanica/schematic/view/layout"
import { BrowserErrors } from "@/lib/browserErrors"
import { client } from "@/providers/ApiProvider"
import type { TEditorSelection } from "./useEditorSelection"

export const useEditorChanges = (id: string, readOnly: boolean, selection: TEditorSelection) => {
  const [busy, setBusy] = useState(false)
  const locked = readOnly || busy
  const retry = () => {
    selection.clear()
    void client.invalidateQueries()
  }
  const commit = async (request: () => Promise<TCircuit>) => {
    if (locked) return
    setBusy(true)
    selection.clear()
    const key = [readCircuitEndpoint.path, { params: { id }, body: {}, query: {} }]
    try {
      const updated = await request()
      await client.cancelQueries({ queryKey: key })
      client.setQueryData(key, updated)
      await client.invalidateQueries({ queryKey: [readLibraryEndpoint.path] })
    } catch (error) {
      BrowserErrors.report(error)
      selection.fail()
      await client.invalidateQueries({ queryKey: key })
    } finally {
      setBusy(false)
    }
  }
  const place = (position: TPlacement) => commit(() => ApiClient.call(setLayoutEndpoint, {
    params: { circuitId: id }, query: {}, body: { placements: [position] }
  }))

  return { busy, locked, retry, commit, place }
}

export type TEditorChanges = ReturnType<typeof useEditorChanges>
