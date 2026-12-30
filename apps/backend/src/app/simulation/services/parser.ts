import { HttpStatusEnum, ErrorCodeEnum } from "../../common/constants"
import type { TData } from "@galvanica/simulation/view"
import { AppError } from "../../common/error"

export const SimulationParser = (() => {
  const malformed = () => new AppError("Incomplete simulation data", HttpStatusEnum.UnprocessableEntity, ErrorCodeEnum.INVALID_RESULTS)

  const parseRaw = (raw: string, op: boolean): TData => {
    const n = Number(/No. Points:\s+(\d+)/.exec(raw)?.[1])
    const width = Number(/No. Variables:\s+(\d+)/.exec(raw)?.[1])
    const complex = raw.includes("Flags: complex")
    if (!n || !width) throw malformed()
    const [header, body] = raw.split("\nValues:\n")
    if (!body) throw malformed()
    const signals: TData["signals"] = header.split("\nVariables:\n")[1].trim().split("\n").map(line => {
      const [, name, kind] = line.trim().split(/\s+/)
      const unit = ({ current: "A", voltage: "V", time: "s", frequency: "Hz" } as Record<string, string>)[kind]
      return { name, unit: unit ?? kind, values: [], imaginary: complex ? [] : null }
    })
    const values = body.trim().split(/\s+/)
    if (width !== signals.length || values.length !== n * (width + 1)) throw malformed()
    let offset = 0
    for (let i = 0; i < n; i++) {
      if (Number(values[offset++]) !== i) throw malformed()
      for (const [j, s] of signals.entries()) {
        const [re, im] = values[offset++].split(",").map(Number)
        if (!Number.isFinite(re) || (complex && j && !Number.isFinite(im))) throw malformed()
        s.values.push(re)
        if (j) s.imaginary?.push(im)
      }
    }
    const axis = op ? { name: "point", unit: "1", values: [0] } : signals.shift()!
    return { axis: { name: axis.name, unit: axis.unit, values: axis.values }, signals }
  }

  return { parseRaw }
})()
