import { HttpStatusEnum, ErrorCodeEnum } from "../../common/constants"
import { once } from "node:events"
import { Worker } from "node:worker_threads"
import type { TData } from "@galvanica/simulation/view"
import { AppError, AppErrors } from "../../common/error"
import { SimulationParser } from "./parser"
import type { TSimulationResult } from "./worker"

type TSimulate = (netlist: string) => Promise<TData>

export const SimulationRunner = (() => {
  const errors = {
    CONVERGENCE: "Check node references, DC paths and source constraints",
    SIMULATION_FAILED: "Check the circuit and analysis settings"
  }

  const withSimulator = async <T>(signal: AbortSignal, op: boolean, execute: (simulate: TSimulate) => Promise<T>) => {
    signal.throwIfAborted()
    const worker = new Worker(require.resolve("./worker"), {
      execArgv: [], env: {}
    })
    const stopped = new AbortController()
    worker.once("error", error => { console.error("Simulator worker failed", AppErrors.from(error).errorId); stopped.abort() })
    worker.once("exit", () => stopped.abort())

    const simulate: TSimulate = async netlist => {
      signal.throwIfAborted()
      const stop = AbortSignal.any([signal, stopped.signal])
      let result: TSimulationResult
      try {
        const response = once(worker, "message", { signal: stop })
        worker.postMessage(netlist)
        result = (await response)[0]
      } catch {
        signal.throwIfAborted()
        throw new AppError("Simulator unavailable", HttpStatusEnum.ServiceUnavailable, ErrorCodeEnum.SIMULATOR_UNAVAILABLE)
      }
      if ("error" in result) throw new AppError(errors[result.error], HttpStatusEnum.UnprocessableEntity, result.error)
      return SimulationParser.parseRaw(result.raw, op)
    }

    try {
      return await execute(simulate)
    } finally {
      await worker.terminate()
    }
  }

  return { withSimulator }
})()
