import { requireWritableMiddleware } from "../chat/middlewares/requireWritableMiddleware"
import { Router } from "express"
import { plotSimulationEndpoint, listSimulationsEndpoint, readSimulationEndpoint, readResultsEndpoint, listSignalsEndpoint } from "@galvanica/simulation/view"
import { runSimulationEndpoint, cancelSimulationEndpoint } from "@galvanica/simulation/action"
import { verifySession } from "../auth/middlewares/verifySession"
import { validateAndParse } from "../common/middleware"
import {
  listSimulationsMiddleware,
  readSimulationMiddleware,
  readResultsMiddleware,
  listSignalsMiddleware,
  runSimulationMiddleware,
  cancelSimulationMiddleware,
  plotSimulationMiddleware
} from "./middlewares"

export const simulationRoutes = Router()

simulationRoutes.get(
  listSimulationsEndpoint.path,
  verifySession,
  validateAndParse({ query: listSimulationsEndpoint.query }),
  listSimulationsMiddleware,
)

simulationRoutes.get(
  readSimulationEndpoint.path,
  verifySession,
  validateAndParse({ params: readSimulationEndpoint.params }),
  readSimulationMiddleware,
)

simulationRoutes.get(
  readResultsEndpoint.path,
  verifySession,
  validateAndParse({
    params: readResultsEndpoint.params,
    query: readResultsEndpoint.query,
  }),
  readResultsMiddleware,
)

simulationRoutes.get(
  listSignalsEndpoint.path,
  verifySession,
  validateAndParse({ params: listSignalsEndpoint.params }),
  listSignalsMiddleware,
)

simulationRoutes.post(
  runSimulationEndpoint.path,
  verifySession,
  validateAndParse({ body: runSimulationEndpoint.body }),
  requireWritableMiddleware,
  runSimulationMiddleware,
)

simulationRoutes.post(
  cancelSimulationEndpoint.path,
  verifySession,
  validateAndParse({ params: cancelSimulationEndpoint.params }),
  requireWritableMiddleware,
  cancelSimulationMiddleware,
)

simulationRoutes.get(
  plotSimulationEndpoint.path,
  verifySession,
  validateAndParse({ params: plotSimulationEndpoint.params }),
  plotSimulationMiddleware,
)
