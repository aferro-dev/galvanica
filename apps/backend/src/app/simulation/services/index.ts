import { simulationDAL } from "../../initDB"
import { SimulationRunner } from "./runner"

export const StartSimulationWorker = () => simulationDAL.init(({ netlist, op }, signal) =>
  SimulationRunner.withSimulator(signal, op, async simulate => ({ data: await simulate(netlist) })))
