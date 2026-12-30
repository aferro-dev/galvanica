import type { NgspiceModule } from "@o.z/ngspice-wasm"

export type TSimulationResult =
  | { raw: string }
  | { error: "CONVERGENCE" | "SIMULATION_FAILED" }

const { parentPort }: typeof import("node:worker_threads") = require("node:worker_threads")
const { default: createNgspice }: typeof import("@o.z/ngspice-wasm") = require("@o.z/ngspice-wasm");

;(() => {

  const args = ["ngspice", "-n", "-b", "-r", "/result.raw", "/input.cir"]

  const runBatch = (module: NgspiceModule) => {
    const argv = module.stackAlloc((args.length + 1) * Uint32Array.BYTES_PER_ELEMENT)
    const pointers = args.map(arg => module.stringToUTF8OnStack(arg))
    module.HEAPU32.set([...pointers, 0], argv / Uint32Array.BYTES_PER_ELEMENT)
    try {
      return module._main(args.length, argv)
    } catch (error) {
      if (error instanceof module.ExitStatus) return (error as { status: number }).status
      return 1
    }
  }

  const run = async (netlist: string): Promise<TSimulationResult> => {
    let convergenceError = false
    const log = (line: string) => {
      if (/singular matrix|analysis aborted|timestep too small|no convergence|error:/i.test(line))
        convergenceError = true
    }
    const module = await createNgspice({
      noInitialRun: true,
      print: log,
      printErr: log,
      preRun: [(runtime: NgspiceModule) => { runtime.ENV.SPICE_ASCIIRAWFILE = "1" }]
    })
    const fs = module.FS
    fs.writeFile("/input.cir", netlist)
    try {
      const status = runBatch(module)
      if (convergenceError) return { error: "CONVERGENCE" }
      if (status !== 0) return { error: "SIMULATION_FAILED" }
      return { raw: fs.readFile("/result.raw", { encoding: "utf8" }) }
    } catch (error) {
      return { error: convergenceError ? "CONVERGENCE" : "SIMULATION_FAILED" }
    }
  }

  parentPort!.on("message", async (netlist: string) => {
    parentPort!.postMessage(await run(netlist))
  })
})()
