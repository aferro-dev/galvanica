import { requireWritableMiddleware } from "../chat/middlewares/requireWritableMiddleware"
import { Router } from "express"
import { readOptimizationEndpoint } from "@galvanica/optimization/view"
import { sweepParameterEndpoint, optimizeCircuitEndpoint, cancelOptimizationEndpoint, applyOptimizationEndpoint } from "@galvanica/optimization/action"
import { verifySession } from "../auth/middlewares/verifySession"
import { validateAndParse } from "../common/middleware"
import {
  readOptimizationMiddleware,
  sweepParameterMiddleware,
  optimizeCircuitMiddleware,
  cancelOptimizationMiddleware,
  applyOptimizationMiddleware
} from "./middlewares"

export const optimizationRoutes = Router()

optimizationRoutes.get(
  readOptimizationEndpoint.path,
  verifySession,
  validateAndParse({ params: readOptimizationEndpoint.params }),
  readOptimizationMiddleware,
)

optimizationRoutes.post(
  sweepParameterEndpoint.path,
  verifySession,
  validateAndParse({ body: sweepParameterEndpoint.body }),
  requireWritableMiddleware,
  sweepParameterMiddleware,
)

optimizationRoutes.post(
  optimizeCircuitEndpoint.path,
  verifySession,
  validateAndParse({ body: optimizeCircuitEndpoint.body }),
  requireWritableMiddleware,
  optimizeCircuitMiddleware,
)

optimizationRoutes.post(
  cancelOptimizationEndpoint.path,
  verifySession,
  validateAndParse({ params: cancelOptimizationEndpoint.params }),
  requireWritableMiddleware,
  cancelOptimizationMiddleware,
)

optimizationRoutes.post(
  applyOptimizationEndpoint.path,
  verifySession,
  validateAndParse({
    params: applyOptimizationEndpoint.params,
    body: applyOptimizationEndpoint.body,
  }),
  requireWritableMiddleware,
  applyOptimizationMiddleware,
)
