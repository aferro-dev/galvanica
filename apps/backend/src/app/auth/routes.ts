import { Router } from "express"
import { registerAction, loginAction, logoutAction, sessionAction } from "@galvanica/auth/action"
import { verifySession } from "./middlewares/verifySession"
import { validateAndParse } from "../common/middleware"
import {
  loginMiddleware,
  registerMiddleware,
  sessionMiddleware,
  logoutMiddleware
} from "./middlewares"

export const AuthRoutes = Router()

AuthRoutes.post(
  loginAction.path,
  validateAndParse({ body: loginAction.body }),
  loginMiddleware,
)

AuthRoutes.post(
  registerAction.path,
  validateAndParse({ body: registerAction.body }),
  registerMiddleware,
)

AuthRoutes.get(
  sessionAction.path,
  verifySession,
  sessionMiddleware,
)

AuthRoutes.post(
  logoutAction.path,
  logoutMiddleware,
)
