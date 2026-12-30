import type { z } from "zod"
import { byId } from "@galvanica/common"
import { plotSimulationOutput } from "@galvanica/simulation/view/plotSimulation"

export const params = byId
export const input = params
export const output = plotSimulationOutput

export type TInput = z.output<typeof input>
export type TOutput = z.output<typeof output>
