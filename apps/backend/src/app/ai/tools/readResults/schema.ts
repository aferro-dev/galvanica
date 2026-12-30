import type { z } from "zod"
import { byId } from "@galvanica/common"
import { readResultsQuery } from "@galvanica/simulation/view/readResults"
import { data } from "@galvanica/simulation/view/schemas"

export const params = byId
export const query = readResultsQuery
export const input = params.extend(query.shape)
export const output = data

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
