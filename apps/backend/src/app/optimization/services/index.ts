import { ErrorCodeEnum } from "../../common/constants"
import { SEARCH_FRACTIONS, RANGE_DIVISOR } from "../constants"
import type { TOptimization } from "@galvanica/optimization/view"
import { optimizationDAL } from "../../initDB"
import { AppErrors, AppError } from "../../common/error"
import { MeasureSignal } from "../../measurement/services/measure"
import { NetlistCompiler } from "../../simulation/services/compiler"
import { SimulationRunner } from "../../simulation/services/runner"
import { Candidate } from "../candidate"

export const StartOptimizationWorker = () => optimizationDAL.init(({ g, body, sweep }, signal) => {
  const { parameters, analysis, target, iterations } = body
  const compileAt = (values: number[]) => NetlistCompiler.compile(Candidate(g, body, values), analysis)
  return SimulationRunner.withSimulator(signal, analysis.type === "op", async simulate => {
    const samples: TOptimization["samples"] = []
    let best: TOptimization["best"] = null
    const ranges = parameters.map(p => [p.minimum, p.maximum])
    const center = ranges.map(([lo, hi]) => (lo + hi) / 2)
    for (let i = 0; i < iterations; i++) {
      const dimension = Math.floor(i / SEARCH_FRACTIONS.length) % parameters.length
      const [lo, hi] = ranges[dimension]
      const values: number[] = best ? [...best.values] : [...center]
      const fraction = sweep ? i / (iterations - 1) : SEARCH_FRACTIONS[i % SEARCH_FRACTIONS.length]
      values[dimension] = fraction === 1 ? hi : lo + fraction * (hi - lo)
      try {
        const data = await simulate(compileAt(values))
        const measured = MeasureSignal(data, target).value
        const deviation = Math.abs(measured - target.value)
        const point = { values, measured, deviation }
        samples.push(point)
        if (!best || deviation < best.deviation!) best = point
      } catch (e) {
        if (!(e instanceof AppError) || ![ErrorCodeEnum.UNMEASURABLE, "CONVERGENCE", "SIMULATION_FAILED"].includes(e.code)) throw AppErrors.from(e)
        samples.push({ values, measured: null, deviation: null })
      }
      if (!sweep && best) {
        if (best.deviation! <= target.tolerance) break
        if ((i + 1) % SEARCH_FRACTIONS.length === 0) {
          const radius = (hi - lo) / RANGE_DIVISOR
          ranges[dimension] = [Math.max(lo, best.values[dimension] - radius), Math.min(hi, best.values[dimension] + radius)]
        }
      }
    }
    return { samples, best, satisfied: best !== null && best.deviation! <= target.tolerance }
  })
})
