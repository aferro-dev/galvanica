import { HttpStatusEnum, ErrorCodeEnum } from "../common/constants"
import { AppError } from "../common/error"
import { Db, type ObjectId } from "mongodb"
import type { TJob, TData } from "@galvanica/simulation/view"
import { COLLECTIONS } from "@galvanica/common/constants"
import { JobService } from "../common/jobs"
export const createSimulationDAL = (getDB: () => Db) => {
  const jobs = JobService.createJobDAL<TJob & { data?: TData, labels?: Record<string, string[]> }, { netlist: string, op: boolean }>(getDB, COLLECTIONS.SIMULATION)
  const results = async (owner: ObjectId, id: string) => {
    const job = await jobs.read(owner, id)
    if (!job.data) throw new AppError("No results available", HttpStatusEnum.Conflict, ErrorCodeEnum.NO_RESULTS)
    return { job, data: job.data }
  }
  return { ...jobs, results }
}
