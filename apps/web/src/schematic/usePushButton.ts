import { useEffect, useState, type KeyboardEvent, type PointerEvent } from "react"
import { updateComponentEndpoint } from "@galvanica/circuit/action"
import type { TCircuit } from "@galvanica/circuit/view"
import { ApiClient } from "@galvanica/common/hooks"
import type { TEditorChanges } from "./useEditorChanges"

type TPress = {
  reference: string
  states?: TCircuit["states"]
  updatedAt?: TCircuit["updatedAt"]
}

export const usePushButton = (graph: TCircuit, changes: TEditorChanges) => {
  const [held, setHeld] = useState<TPress>()
  const release = () => setHeld(undefined)
  useEffect(() => {
    window.addEventListener("blur", release)
    return () => window.removeEventListener("blur", release)
  }, [])

  const press = (reference: string) => {
    if (changes.locked || held) return
    const contact = { reference }
    setHeld(contact)
    void changes.commit(async () => {
      try {
        const { pressedStates, ...released } = await ApiClient.call(updateComponentEndpoint, {
          params: { id: graph.id, componentId: reference }, body: { parameters: {} }, query: {}
        })
        setHeld(current => current === contact ? { reference, states: pressedStates, updatedAt: released.updatedAt } : current)
        return released
      } catch (error) {
        release()
        throw error
      }
    })
  }
  const handlers = (reference: string) => ({
    onPointerDown: (event: PointerEvent<SVGGElement>) => {
      if (!event.isPrimary || event.button !== 0 || changes.locked || held) return
      event.currentTarget.setPointerCapture(event.pointerId)
      press(reference)
    },
    onLostPointerCapture: release,
    onPointerCancel: release,
    onPointerUp: release,
    onBlur: release,
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return
      event.preventDefault()
      if (!event.repeat) press(reference)
    },
    onKeyUp: (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") release()
    }
  })
  return {
    displayed: held?.states === undefined || held.updatedAt !== graph.updatedAt ? graph : { ...graph, states: held.states },
    pressed: held?.reference,
    handlers
  }
}
