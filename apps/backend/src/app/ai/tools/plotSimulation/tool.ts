import type { ObjectId } from "mongodb"
import { simulationDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const PlotSimulation = async (owner: ObjectId, params: TInput): Promise<TOutput> => {
  const { job, data } = await simulationDAL.results(owner, params.id)
  const traces = data.signals.map(s => {
    const points = data.axis.values.map((x, i) => ({
      x, y: s.imaginary ? Math.hypot(s.values[i], s.imaginary[i]) : s.values[i]
    }))
    const terminals = job.labels?.[s.name.toLowerCase()]
    const label = terminals ? terminals.join(" · ") : s.name
    return { name: s.name, label, unit: s.unit, points, last: points[points.length - 1].y }
  })
  const result = { axis: data.axis, traces }
  return output.parse(result)
}
