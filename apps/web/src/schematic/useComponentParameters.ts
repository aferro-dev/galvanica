import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { updateComponentEndpoint, removeComponentEndpoint } from "@galvanica/circuit/action"
import type { TComponent } from "@galvanica/circuit/view"
import { ComponentDefinitions } from "@galvanica/component/constants"
import { ApiClient } from "@galvanica/common/hooks"
import { FULL_TURN, TURN } from "@galvanica/schematic/constants"
import type { TPlacement } from "@galvanica/schematic/view/layout"
import type { TEditorChanges } from "./useEditorChanges"

export const useComponentParameters = (id: string, part: TComponent, placement: TPlacement, changes: TEditorChanges) => {
  const { control, register, handleSubmit } = useForm({
    resolver: zodResolver(updateComponentEndpoint.body),
    defaultValues: { parameters: part.parameters }
  })
  const params = { id, componentId: part.reference }
  const definition = ComponentDefinitions[part.component]
  const fields = part.component === "switch" ? [] : Object.keys(part.parameters).map(name => ({
    name, rule: definition.parameters[name], input: register(`parameters.${name}`, { valueAsNumber: true })
  }))
  const save = handleSubmit(body =>
    changes.commit(() => ApiClient.call(updateComponentEndpoint, { params, body, query: {} })))
  const remove = () => changes.commit(() => ApiClient.call(removeComponentEndpoint, { params, body: {}, query: {} }))
  const rotate = () => changes.place({
    ...placement, rotation: (placement.rotation + TURN) % FULL_TURN as TPlacement["rotation"]
  })
  return { control, fields, description: definition.description, save, remove, rotate }
}
