import { z } from "zod"
import { byId, empty, type TEndpoint } from "../../common"
import { circuit, parameters, reference } from "../view"

export const updateComponentParams = byId.extend({ componentId: reference })

export const updateComponentBody = z.strictObject({ parameters })

export const updateComponentEndpoint = {
  method: "patch",
  path: "/circuit/:id/component/:componentId",
  description: "Patch SI parameters by reference or click a momentary button with empty parameters",
  params: updateComponentParams,
  body: updateComponentBody,
  query: empty,
  output: circuit.extend({ pressedStates: circuit.shape.states.optional() })
} satisfies TEndpoint
