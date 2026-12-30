import { requireWritableMiddleware } from "../chat/middlewares/requireWritableMiddleware"
import { Router } from "express"
import { setLayoutEndpoint } from "@galvanica/schematic/action"
import { setLayoutMiddleware } from "./middlewares/setLayout"
import { readSchematicEndpoint, exportFalstadEndpoint, exportSvgEndpoint } from "@galvanica/schematic/view"
import { verifySession } from "../auth/middlewares/verifySession"
import { validateAndParse } from "../common/middleware"
import {
  readSchematicMiddleware,
  exportFalstadMiddleware,
  exportSvgMiddleware
} from "./middlewares"

export const schematicRoutes = Router()

schematicRoutes.get(
  readSchematicEndpoint.path,
  verifySession,
  validateAndParse({ params: readSchematicEndpoint.params }),
  readSchematicMiddleware,
)

schematicRoutes.get(
  exportSvgEndpoint.path,
  verifySession,
  validateAndParse({ params: exportSvgEndpoint.params }),
  exportSvgMiddleware,
)

schematicRoutes.get(
  exportFalstadEndpoint.path,
  verifySession,
  validateAndParse({ params: exportFalstadEndpoint.params }),
  exportFalstadMiddleware,
)

schematicRoutes.patch(
  setLayoutEndpoint.path,
  verifySession,
  validateAndParse({ params: setLayoutEndpoint.params, body: setLayoutEndpoint.body }),
  requireWritableMiddleware,
  setLayoutMiddleware,
)
