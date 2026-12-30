import { Router } from "express"
import { listMeasurementsEndpoint } from "@galvanica/measurement/view"
import { measureEndpoint, measureBatchEndpoint } from "@galvanica/measurement/action"
import { verifySession } from "../auth/middlewares/verifySession"
import { validateAndParse } from "../common/middleware"
import {
  listMeasurementsMiddleware,
  measureMiddleware,
  measureBatchMiddleware
} from "./middlewares"

export const measurementRoutes = Router()

measurementRoutes.get(
  listMeasurementsEndpoint.path,
  verifySession,
  listMeasurementsMiddleware,
)

measurementRoutes.post(
  measureEndpoint.path,
  verifySession,
  validateAndParse({ body: measureEndpoint.body }),
  measureMiddleware,
)

measurementRoutes.post(
  measureBatchEndpoint.path,
  verifySession,
  validateAndParse({ body: measureBatchEndpoint.body }),
  measureBatchMiddleware,
)
