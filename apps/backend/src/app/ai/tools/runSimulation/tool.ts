import { ObjectId } from "mongodb"
import { AppErrors } from "../../../common/error"
import { circuitDAL, simulationDAL } from "../../../initDB"
import { InspectCircuit } from "../../../circuit/inspect"
import { NetlistCompiler } from "../../../simulation/services/compiler"
import { BRANCH_PREFIX } from "../../../simulation/constants/signals"
import { JobEnum } from "@galvanica/simulation/constants"
import { output, type TInput, type TOutput } from "./schema"

export const RunSimulation = async (owner: ObjectId, body: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(body.circuitId) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const graph = document.current
  const netlist = NetlistCompiler.compile(graph, body.analysis)
  const { nodes } = InspectCircuit(graph)
  const labels = new Map<string, string[]>()
  for (const [pin, node] of Object.entries(nodes)) {
    const key = `v(${node})`
    const terminals = labels.get(key) ?? []
    terminals.push(pin)
    labels.set(key, terminals)
  }
  for (const part of graph.components) {
    const prefix = BRANCH_PREFIX[part.component]
    if (prefix) labels.set(`i(${prefix}_${part.reference.toLowerCase()})`, [part.reference])
  }
  signal?.throwIfAborted()
  const result = await simulationDAL.start(owner,
    { ...body, labels: Object.fromEntries(labels), id: new ObjectId().toHexString(), createdAt: new Date().toISOString(), status: JobEnum.Running },
    { netlist, op: body.analysis.type === "op" })
  if (!signal) return output.parse(result)
  const cancel = () => { void simulationDAL.cancel(owner, result.id).catch(AppErrors.from) }
  signal.addEventListener("abort", cancel, { once: true })
  if (signal.aborted) cancel()
  try {
    return output.parse(await simulationDAL.wait(owner, result.id, signal))
  } finally {
    signal.removeEventListener("abort", cancel)
  }
}
