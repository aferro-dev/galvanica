import { HttpStatusEnum, ErrorCodeEnum } from "../../common/constants"
import { MetricEnum as M } from "@galvanica/measurement/constants"
import type { TReading, TSpec } from "@galvanica/measurement/action"
import type { TData } from "@galvanica/simulation/view"
import { AppError } from "../../common/error"

export const MeasureSignal = (() => {
  const unavailable = (message: string): never => { throw new AppError(message, HttpStatusEnum.UnprocessableEntity, ErrorCodeEnum.UNMEASURABLE) }

  const bounds = (values: number[]) => values.reduce(([lo, hi], x) => [Math.min(lo, x), Math.max(hi, x)], [Infinity, -Infinity])

  const measure = (data: TData, s: TSpec): TReading => {
    const get = (name: string) => data.signals.find(v => v.name === name) ?? unavailable(`Unknown signal ${name}`)
    const signal = get(s.signal)
    const ref = s.reference ? get(s.reference) : undefined
    const axis = data.axis.values
    const ac = data.axis.unit === "Hz"
    const { metric } = s
    if (s.at !== undefined && ![M.Current, M.Voltage, M.Phase, M.Gain, M.Power].includes(metric))
      return unavailable("Use start and stop for interval metrics")
    const indices = axis.map((_, i) => i).filter(i =>
      (s.start === undefined || axis[i] >= s.start - Math.abs(s.start) * 1e-10) &&
      (s.stop === undefined || axis[i] <= s.stop + Math.abs(s.stop) * 1e-10))
    if (!indices.length) return unavailable("Empty measurement interval")
    if (s.at !== undefined) {
      const at = s.at
      const [min, max] = bounds(indices.map(i => axis[i]))
      const epsilon = Math.max(Math.abs(at), 1e-15) * 1e-10
      if (at < min - epsilon || at > max + epsilon) return unavailable("Point outside analysis range")
      const closest = indices.reduce((a, b) => Math.abs(axis[a] - at) <= Math.abs(axis[b] - at) ? a : b)
      indices.splice(0, indices.length, closest)
    }
    const x = indices.map(i => axis[i])
    const magnitude = (v: typeof signal, i: number) => v.imaginary ? Math.hypot(v.values[i], v.imaginary[i]) : v.values[i]
    const angle = (v: typeof signal, i: number) => Math.atan2(v.imaginary![i], v.values[i])
    const y = indices.map(i => {
      if (metric === M.Power) {
        if (!ref || ref.unit !== "A" || signal.unit !== "V" || ac) return unavailable("Power requires a voltage and current in DC or transient analysis")
        return signal.values[i] * ref.values[i]
      }
      if (metric === M.Phase) {
        if (!ac || !magnitude(signal, i) || (ref && !magnitude(ref, i))) return unavailable("Phase requires nonzero AC signals")
        return ((angle(signal, i) - (ref ? angle(ref, i) : 0)) * 180 / Math.PI + 540) % 360 - 180
      }
      if (metric === M.Gain && (!ref || ref.unit !== signal.unit)) return unavailable("Select a matching input reference")
      return magnitude(signal, i) / (ref ? magnitude(ref, i) : 1)
    })
    if (!y.every(Number.isFinite)) return unavailable("Undefined ratio")
    const [min, max] = bounds(y)
    const result = (value: number, unit = signal.unit) => {
      if (!Number.isFinite(value)) return unavailable("Undefined measurement")
      return { metric, signal: s.signal, value, unit, start: x[0], stop: x[x.length - 1] }
    }
    const single = (unit: string) => y.length === 1 ? result(y[0], unit) : unavailable("Specify at for point measurements")
    const cross = (level: number, rising: boolean, log: boolean, after = -Infinity) => {
      for (let i = 1; i < y.length; i++) {
        const a = y[i - 1], b = y[i]
        if (rising ? a < level && b >= level : a > level && b <= level) {
          const t = (level - a) / (b - a)
          const point = log ? x[i-1] * (x[i] / x[i-1]) ** t : x[i-1] + t * (x[i] - x[i-1])
          if (point > after) return point
        }
      }
      return Infinity
    }
    if (ref && ![M.Power, M.Gain, M.Phase, M.Cutoff, M.Bandwidth].includes(metric))
      return unavailable("This metric uses one signal")
    switch (metric) {
      case M.Voltage: case M.Current:
        if (signal.unit !== (metric === M.Voltage ? "V" : "A")) return unavailable("Incorrect signal unit")
        return single(signal.unit)
      case M.Gain: return single("1")
      case M.Phase: return single("°")
      case M.Power: return single("W")
      case M.Min: return result(min)
      case M.Max: return result(max)
      case M.Range: case M.Ripple: return result(max - min)
      case M.Average: case M.Rms: {
        if (ac) return unavailable("Use DC or transient data")
        const f = (v: number) => metric === M.Rms ? v * v : v
        const area = y.slice(1).reduce((sum, v, i) => sum + (f(v) + f(y[i])) * (x[i+1] - x[i]) / 2, 0)
        const mean = x.length === 1 ? f(y[0]) : area / (x[x.length-1] - x[0])
        return result(metric === M.Rms ? Math.sqrt(mean) : mean)
      }
      case M.Cutoff: case M.Bandwidth: {
        if (!ac) return unavailable("Use an AC sweep")
        const level = max / Math.SQRT2
        const low = cross(level, true, true), high = cross(level, false, true)
        if (metric === M.Cutoff) return result(Math.min(low, high), "Hz")
        if (!(low < high)) return unavailable("Both band edges are required")
        return result(high - low, "Hz")
      }
      case M.Rise: case M.Fall: {
        if (data.axis.unit !== "s") return unavailable("Use transient data")
        const rise = metric === M.Rise
        const a = cross(min + (max-min) * (rise ? 0.1 : 0.9), rise, false)
        return result(cross(min + (max-min) * (rise ? 0.9 : 0.1), rise, false, a) - a, "s")
      }
      case M.Clipping: case M.Saturation: {
        const { lower, upper } = s
        if (ac || lower === undefined || upper === undefined || lower >= upper) return unavailable("Supply lower and upper limits for DC or transient data")
        return result(Number(min <= lower || max >= upper), "1")
      }
    }
  }

  return measure
})()
