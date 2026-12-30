import { z } from "zod"
import { byId, empty, type TEndpoint } from "../../common"
import { signal } from "./schemas"

export const listSignalsOutput = z.array(signal)

export const listSignalsEndpoint = {
  method: "get",
  path: "/simulation/:id/signals",
  description: "Discover signal names for measurement",
  params: byId,
  body: empty,
  query: empty,
  output: listSignalsOutput
} satisfies TEndpoint
