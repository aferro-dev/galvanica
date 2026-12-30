import { ObjectId } from "mongodb"
import { VerdictEnum as V } from "@galvanica/verification/constants"
import { simulationDAL, verificationDAL } from "../../../initDB"
import { MeasureSignal } from "../../../measurement/services/measure"
import { AppError, AppErrors } from "../../../common/error"
import { output, type TInput, type TOutput } from "./schema"

export const VerifyCircuit = async (owner: ObjectId, { simulationId, targets }: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const { data, job } = await simulationDAL.results(owner, simulationId)
  const checks = targets.map(target => {
    try {
      const reading = MeasureSignal(data, target)
      const deviation = Math.abs(reading.value - target.value)
      const status = deviation <= target.tolerance ? V.Verified : V.Failed
      return { target, reading, deviation, status }
    } catch (e) {
      if (!(e instanceof AppError)) throw AppErrors.from(e)
      return { target, reading: null, deviation: null, status: V.Inconclusive }
    }
  })
  const status = checks.some(c => c.status === V.Failed) ? V.Failed :
    checks.every(c => c.status === V.Verified) ? V.Verified : V.Inconclusive
  signal?.throwIfAborted()
  const result = await verificationDAL.insert(owner, {
    id: new ObjectId().toHexString(), createdAt: new Date().toISOString(), circuitId: job.circuitId, simulationId, checks, status
  })
  return output.parse(result)
}
