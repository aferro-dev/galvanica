import { ComponentDefinitions, SwitchStateEnum, type TComponentName } from "../../component/constants"
import { z } from "zod"
import { id } from "../../common"
import { layout, reference } from "../../schematic/view/layout"

export { reference }
export const parameters = z.record(reference, z.number()).refine(values =>
  values.closed === undefined || values.closed === SwitchStateEnum.Off || values.closed === SwitchStateEnum.On)
const syntax = Object.entries(ComponentDefinitions).map(([name, spec]) => {
  const values = Object.entries(spec.parameters).map(([key, rule]) =>
    `${key}${rule.required ? "" : "?"} (${rule.unit})`)
  return `${name} [${spec.model}] pins ${spec.terminals.join(", ")} parameters {${values.join(", ")}}`
}).join("\n")
export const component = z.strictObject({
  reference,
  component: z.literal(Object.keys(ComponentDefinitions) as TComponentName[]).describe(syntax),
  parameters
}).refine(part => part.component !== "button" || Object.keys(part.parameters).length === 0)
  .refine(part => part.component !== "switch" ||
  (Object.keys(part.parameters).length === 1 && part.parameters.closed !== undefined))
export const pin = z.strictObject({ component: reference, terminal: z.string().min(1) })
export const wire = z.strictObject({ from: pin, to: pin })
export const connectionId = z.string().regex(/^[A-Za-z0-9_-]+$/).describe("Wire identifier unique within this circuit")
export const connection = wire.extend({ id: connectionId })
export const name = z.string().trim().min(1)
export const graph = z.strictObject({
  name, components: z.array(component), connections: z.array(connection)
})
export const summary = z.object({ id, name, updatedAt: z.iso.datetime() })
const storedCircuit = summary.extend({ ...graph.shape, layout })
export type TStoredCircuit = z.infer<typeof storedCircuit>
export const componentState = z.object({
  voltages: z.record(z.string(), z.number()),
  current: z.number().nullable(),
  brightness: z.number().min(0).max(1)
})
export const circuit = storedCircuit.extend({ states: z.record(reference, componentState).nullable() })
export type TCircuit = z.infer<typeof circuit>
export type TComponent = z.infer<typeof component>
export type TPin = z.infer<typeof pin>
export const folder = z.object({ name })
export const libraryItem = summary.extend({ folder: name.nullable() })
export const library = z.object({
  items: z.array(libraryItem), total: z.number(),
  folders: z.array(folder.extend({ items: z.array(libraryItem) }))
})
export type TLibrary = z.output<typeof library>
export type TLibraryItem = z.output<typeof libraryItem>
