import { Controller } from "react-hook-form"
import { SwitchStateEnum } from "@galvanica/component/constants"
import { Check, RotateCw, Trash2 } from "lucide-react"
import type { TComponent } from "@galvanica/circuit/view"
import type { TPlacement } from "@galvanica/schematic/view/layout"
import { GalvanicaDialog, GalvanicaButton, GalvanicaIconButton, GalvanicaInput } from "@/components/galvanica"
import type { TEditorChanges } from "./useEditorChanges"
import { useComponentParameters } from "./useComponentParameters"

type TProps = {
  id: string
  part: TComponent
  placement: TPlacement
  changes: TEditorChanges
  close: () => void
}

export const ComponentParameters = ({ id, part, placement, changes, close }: TProps) => {
  const { control, fields, description, save, remove, rotate } = useComponentParameters(id, part, placement, changes)
  return <GalvanicaDialog title={part.reference} description={description} onClose={close}>
    <form className="part-fields" onSubmit={save}>
      {part.component === "switch" && <Controller control={control} name="parameters.closed" render={({ field }) =>
        <GalvanicaButton type="button" role="switch" aria-checked={field.value === SwitchStateEnum.On}
          variant={field.value === SwitchStateEnum.On ? "default" : "outline"}
          onClick={() => field.onChange(field.value === SwitchStateEnum.On ? SwitchStateEnum.Off : SwitchStateEnum.On)}>
          {field.value === SwitchStateEnum.On ? "ON" : "OFF"}
        </GalvanicaButton>
      } />}
      {fields.map(({ name, rule, input }) => <label key={name}>
        <span>{name}</span>
        <GalvanicaInput type="number" step="any" min={rule.minimum} max={rule.maximum} required {...input} />
        <span>{rule.unit}</span>
      </label>)}
      <div className="actions">
        <GalvanicaIconButton type="button" aria-label="Delete component" color="destructive" icon={Trash2} onClick={remove} />
        <GalvanicaIconButton type="button" icon={RotateCw} aria-label="Rotate component" onClick={rotate} />
        <GalvanicaButton type="button" onClick={close}>Cancel</GalvanicaButton>
        {(fields.length > 0 || part.component === "switch") && <GalvanicaButton color="primary" icon={Check} type="submit">Save</GalvanicaButton>}
      </div>
    </form>
  </GalvanicaDialog>
}
