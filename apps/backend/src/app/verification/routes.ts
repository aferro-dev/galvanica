import { requireWritableMiddleware } from "../chat/middlewares/requireWritableMiddleware"
import { Router } from "express"
import { listVerificationsEndpoint, readVerificationEndpoint } from "@galvanica/verification/view"
import { verifyCircuitEndpoint } from "@galvanica/verification/action"
import { verifySession } from "../auth/middlewares/verifySession"
import { validateAndParse } from "../common/middleware"
import {
  listVerificationsMiddleware,
  readVerificationMiddleware,
  verifyCircuitMiddleware
} from "./middlewares"

export const verificationRoutes = Router()

verificationRoutes.get(
  listVerificationsEndpoint.path,
  verifySession,
  validateAndParse({ query: listVerificationsEndpoint.query }),
  listVerificationsMiddleware,
)

verificationRoutes.get(
  readVerificationEndpoint.path,
  verifySession,
  validateAndParse({ params: readVerificationEndpoint.params }),
  readVerificationMiddleware,
)

verificationRoutes.post(
  verifyCircuitEndpoint.path,
  verifySession,
  validateAndParse({ body: verifyCircuitEndpoint.body }),
  requireWritableMiddleware,
  verifyCircuitMiddleware,
)
