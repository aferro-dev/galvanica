import { ObjectId } from "mongodb"
import { AppErrors } from "../../../common/error"
import { circuitDAL, optimizationDAL } from "../../../initDB"
import { JobEnum } from "@galvanica/simulation/constants"
import { NetlistCompiler } from "../../../simulation/services/compiler"
import { Candidate } from "../../../optimization/candidate"
import { output, type TInput, type TOutput } from "./schema"

export const SweepParameter = async (owner: ObjectId, body: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(body.circuitId) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const g = document.current
  const { parameters, analysis } = body
  if (parameters.length !== 1) throw AppErrors.invalid("Sweep one parameter at a time")
  if (new Set(parameters.map(p => p.component + "." + p.parameter)).size !== parameters.length) throw AppErrors.invalid("Duplicate parameter")
  for (const p of parameters) {
    if (p.minimum >= p.maximum) throw AppErrors.invalid("Use increasing parameter bounds")
    if (analysis.type === "dc" && p.component === analysis.source && p.parameter === "dc") throw AppErrors.invalid("Already swept by DC analysis")
  }
  const compileAt = (values: number[]) => NetlistCompiler.compile(Candidate(g, body, values), analysis)
  compileAt(parameters.map(p => p.minimum))
  compileAt(parameters.map(p => p.maximum))
  const job = {
    ...body, id: new ObjectId().toHexString(), createdAt: new Date().toISOString(), status: JobEnum.Running, samples: [], best: null, satisfied: false
  }
  signal?.throwIfAborted()
  const result = await optimizationDAL.start(owner, job, { g, body: job, sweep: true })
  if (!signal) return output.parse(result)
  const cancel = () => { void optimizationDAL.cancel(owner, result.id).catch(AppErrors.from) }
  signal.addEventListener("abort", cancel, { once: true })
  if (signal.aborted) cancel()
  try {
    return output.parse(await optimizationDAL.wait(owner, result.id, signal))
  } finally {
    signal.removeEventListener("abort", cancel)
  }
}
