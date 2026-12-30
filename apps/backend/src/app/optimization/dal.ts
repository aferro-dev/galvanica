import type { TStoredCircuit } from "@galvanica/circuit/view"
import { Db } from "mongodb"
import type { TOptimization } from "@galvanica/optimization/view"
import { COLLECTIONS } from "@galvanica/common/constants"
import { JobService } from "../common/jobs"
export const createOptimizationDAL = (getDB: () => Db) => JobService.createJobDAL<TOptimization, { g: TStoredCircuit, body: TOptimization, sweep: boolean }>(getDB, COLLECTIONS.OPTIMIZATION)
