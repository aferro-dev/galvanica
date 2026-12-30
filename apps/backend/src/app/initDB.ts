import { MigrateCircuitFolders } from "./mongodb/migrateCircuitFolders"
import { createChatDAL } from "./chat/dal"
import { MongoService, client } from "./mongodb"
import { createSessionDAL } from "./auth/sessionDAL"
import { createUserDAL } from "./user/dal"
import { createCircuitDAL } from "./circuit/dal"
import { createSimulationDAL } from "./simulation/dal"
import { createOptimizationDAL } from "./optimization/dal"
import { createVerificationDAL } from "./verification/dal"

export const chatDAL = createChatDAL(MongoService.getDB)
export const userDAL = createUserDAL(MongoService.getDB)
export const sessionDAL = createSessionDAL(MongoService.getDB)
export const circuitDAL = createCircuitDAL(MongoService.getDB)
export const simulationDAL = createSimulationDAL(MongoService.getDB)
export const optimizationDAL = createOptimizationDAL(MongoService.getDB)
export const verificationDAL = createVerificationDAL(MongoService.getDB)

export const DatabaseService = (() => {
  const initDB = async () => {
    await client.connect()
    await MigrateCircuitFolders(MongoService.getDB())
    await Promise.all([chatDAL, userDAL, sessionDAL, circuitDAL, simulationDAL, optimizationDAL, verificationDAL].map(dal => dal.initIndexes()))
  }

  return { initDB }
})()
