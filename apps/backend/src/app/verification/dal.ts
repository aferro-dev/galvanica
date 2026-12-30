import { Db } from "mongodb"
import type { TReport } from "@galvanica/verification/view"
import { COLLECTIONS } from "@galvanica/common/constants"
import { MongoService } from "../mongodb"
export const createVerificationDAL = (getDB: () => Db) => MongoService.createRecordDAL<TReport>(getDB, COLLECTIONS.VERIFICATION)
