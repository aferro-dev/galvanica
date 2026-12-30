import { addComponentEndpoint } from "@galvanica/circuit/action"
import type { TCircuit, TComponent } from "@galvanica/circuit/view"
import { ComponentDefinitions } from "@galvanica/component/constants"
import { ApiClient } from "@galvanica/common/hooks"
import type { TEditorChanges } from "./useEditorChanges"

export const useComponentPalette = (graph: TCircuit, commit: TEditorChanges["commit"]) => {
  const add = (component: TComponent["component"]) => {
    const { prefix, defaults } = ComponentDefinitions[component]
    let i = 1
    while (graph.components.some(c => c.reference.toUpperCase() === prefix + i)) i++
    return commit(() => ApiClient.call(addComponentEndpoint, {
      params: { id: graph.id }, body: { reference: prefix + i, component, parameters: defaults }, query: {}
    }))
  }
  return Array.from(addComponentEndpoint.body.shape.component.values, kind => ({ kind, onClick: () => add(kind) }))
}
