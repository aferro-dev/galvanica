import { z } from "zod"
import { byId, empty, type TEndpoint } from "../../common"
import { data } from "./schemas"

export const readResultsQuery = z.strictObject({ signal: z.string().optional() })

export const readResultsEndpoint = {
  method: "get",
  path: "/simulation/:id/results",
  description: "Read raw SI samples, optionally select one signal",
  params: byId,
  body: empty,
  query: readResultsQuery,
  output: data
} satisfies TEndpoint
