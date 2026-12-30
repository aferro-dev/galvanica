import { z } from "zod"
import { byId, empty, type TEndpoint } from "../../common"
import { signal } from "./schemas"

export const plotSimulationOutput = z.object({ axis: signal, traces: z.array(signal.extend({ label: z.string(), points: z.array(z.object({ x: z.number(), y: z.number() })), last: z.number() })) })

export const plotSimulationEndpoint = {
  method: "get",
  path: "/simulation/:id/plot",
  description: "Read voltage magnitudes and samples for display",
  params: byId,
  body: empty,
  query: empty,
  output: plotSimulationOutput
} satisfies TEndpoint
