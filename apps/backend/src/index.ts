import { reportErrorAction } from "@galvanica/common/action"
import { reportErrorMiddleware } from "./app/common/middlewares/reportError"
import { AppError, AppErrors } from "./app/common/error"
import { API_HOST, API_PORT, HttpStatusEnum, ErrorCodeEnum } from "./app/common/constants"
import { API_PREFIX } from "@galvanica/common/constants"
import { StartSimulationWorker } from "./app/simulation/services"
import { StartOptimizationWorker } from "./app/optimization/services"
import { ErrorLog } from "./app/common/errorContext"
import { ChatService } from "./app/chat/service"
import { chatRoutes } from "./app/chat/routes"
import { env } from "./app/initEnv"
import express from "express"
import path from "node:path"
import { DatabaseService } from "./app/initDB"
import { SessionPolicy } from "./app/auth/sessionPolicy"
import { AuthRoutes } from "./app/auth/routes"
import { verifySession } from "./app/auth/middlewares/verifySession"
import { handleError, validateAndParse } from "./app/common/middleware"
import { documentation } from "./app/common/docs"
import { circuitRoutes } from "./app/circuit/routes"
import { simulationRoutes } from "./app/simulation/routes"
import { measurementRoutes } from "./app/measurement/routes"
import { optimizationRoutes } from "./app/optimization/routes"
import { verificationRoutes } from "./app/verification/routes"
import { schematicRoutes } from "./app/schematic/routes"

;(async () => {
  await DatabaseService.initDB()
  await ChatService.recover()
  await Promise.all([StartSimulationWorker(), StartOptimizationWorker()])
  const app = express()
  const api = express.Router()
  const web = path.resolve(__dirname, "../../web")
  app.set("trust proxy", "loopback")
  app.disable("x-powered-by")
  app.get("/health", (req, res, next) => {
    try {
      res.json({ status: "ok", uptime: process.uptime() })
    } catch (error) {
      console.error("Failed to report application health", ErrorLog.errorContext(req, error))
      next(error)
    }
  })
  app.use(API_PREFIX, SessionPolicy.createRequestProtection(env.NODE_ENV === "production"), express.json({ limit: Infinity }), api)
  api.use(AuthRoutes)
  api.post(
    reportErrorAction.path,
    verifySession,
    validateAndParse({ body: reportErrorAction.body }),
    reportErrorMiddleware,
  )
  api.get("/contracts", verifySession, (req, res, next) => {
    try {
      res.json(documentation)
    } catch (error) {
      console.error("Failed to serve API contracts", ErrorLog.errorContext(req, error))
      next(error)
    }
  })
  api.use(chatRoutes, circuitRoutes, simulationRoutes, measurementRoutes, optimizationRoutes, verificationRoutes, schematicRoutes)
  if (env.NODE_ENV === "production") {
    app.use(express.static(web, { redirect: false }))
    app.get(/^\/(?!api(?:\/|$)).*/, async (req, res, next) => {
      try {
        await new Promise<void>((resolve, reject) => {
          res.sendFile(path.join(web, "index.html"), error => error ? reject(error) : resolve())
        })
      } catch (error) {
        console.error("Failed to serve the web application", ErrorLog.errorContext(req, error))
        next(error)
      }
    })
  }
  app.use((req, res, next) => {
    try {
      throw new AppError("Unknown operation", HttpStatusEnum.NotFound, ErrorCodeEnum.NOT_FOUND)
    } catch (error) {
      console.error("Failed to send the unknown operation response", ErrorLog.errorContext(req, error))
      next(error)
    }
  })
  app.use(handleError)
  app.listen(API_PORT, API_HOST, () => console.log(`Galvanica ready on port ${API_PORT}`))
})().catch(error => {
  AppErrors.from(error)
  process.exit(1)
})
