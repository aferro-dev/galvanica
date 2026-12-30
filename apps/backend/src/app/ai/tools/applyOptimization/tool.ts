import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { ObjectId } from "mongodb"
import { circuitDAL, optimizationDAL } from "../../../initDB"
import { AppError, AppErrors } from "../../../common/error"
import { HttpStatusEnum, ErrorCodeEnum } from "../../../common/constants"
import { Candidate } from "../../../optimization/candidate"
import { output, type TInput, type TOutput } from "./schema"

export const ApplyOptimization = async (owner: ObjectId, params: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const job = await optimizationDAL.read(owner, params.id)
  if (!job.best) throw new AppError("No candidate available", HttpStatusEnum.Conflict, ErrorCodeEnum.NO_CANDIDATE)
  const key = { owner, _id: new ObjectId(job.circuitId) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const circuit = document.current
  const result = Candidate(circuit, job, job.best.values)
  result.updatedAt = new Date().toISOString()
  signal?.throwIfAborted()
  const write = await circuitDAL.updateComponents(key, result)
  if (!write.matchedCount) throw AppErrors.conflict()
  return output.parse(await OperatingPoint.advance(key, result, document.electrical, signal))
}
