import { requireWritableMiddleware } from "../chat/middlewares/requireWritableMiddleware"
import { Router } from "express"
import { readLibraryEndpoint, listCircuitsEndpoint, readCircuitEndpoint, getNetlistEndpoint } from "@galvanica/circuit/view"
import {
  renameFolderEndpoint,
  organizeCircuitEndpoint,
  createCircuitEndpoint,
  updateCircuitEndpoint,
  deleteCircuitEndpoint,
  duplicateCircuitEndpoint,
  validateCircuitEndpoint,
  editCircuitEndpoint,
  addComponentEndpoint,
  updateComponentEndpoint,
  removeComponentEndpoint,
  connectEndpoint,
  disconnectEndpoint
} from "@galvanica/circuit/action"
import { verifySession } from "../auth/middlewares/verifySession"
import { validateAndParse } from "../common/middleware"
import {
  listCircuitsMiddleware,
  organizeCircuitMiddleware,
  renameFolderMiddleware,
  readLibraryMiddleware,
  readCircuitMiddleware,
  getNetlistMiddleware,
  createCircuitMiddleware,
  duplicateCircuitMiddleware,
  updateCircuitMiddleware,
  deleteCircuitMiddleware,
  validateCircuitMiddleware,
  editCircuitMiddleware,
  addComponentMiddleware,
  updateComponentMiddleware,
  removeComponentMiddleware,
  connectMiddleware,
  disconnectMiddleware
} from "./middlewares"

export const circuitRoutes = Router()

circuitRoutes.patch(
  organizeCircuitEndpoint.path,
  verifySession,
  validateAndParse({ params: organizeCircuitEndpoint.params, body: organizeCircuitEndpoint.body }),
  requireWritableMiddleware,
  organizeCircuitMiddleware,
)

circuitRoutes.patch(
  renameFolderEndpoint.path,
  verifySession,
  validateAndParse({ body: renameFolderEndpoint.body }),
  requireWritableMiddleware,
  renameFolderMiddleware,
)

circuitRoutes.get(
  readLibraryEndpoint.path,
  verifySession,
  validateAndParse({  }),
  readLibraryMiddleware,
)

circuitRoutes.get(
  listCircuitsEndpoint.path,
  verifySession,
  validateAndParse({ query: listCircuitsEndpoint.query }),
  listCircuitsMiddleware,
)

circuitRoutes.get(
  readCircuitEndpoint.path,
  verifySession,
  validateAndParse({ params: readCircuitEndpoint.params }),
  readCircuitMiddleware,
)


circuitRoutes.get(
  getNetlistEndpoint.path,
  verifySession,
  validateAndParse({ params: getNetlistEndpoint.params }),
  getNetlistMiddleware,
)

circuitRoutes.post(
  createCircuitEndpoint.path,
  verifySession,
  validateAndParse({ body: createCircuitEndpoint.body }),
  requireWritableMiddleware,
  createCircuitMiddleware,
)

circuitRoutes.post(
  duplicateCircuitEndpoint.path,
  verifySession,
  validateAndParse({
    body: duplicateCircuitEndpoint.body,
    params: duplicateCircuitEndpoint.params,
  }),
  requireWritableMiddleware,
  duplicateCircuitMiddleware,
)

circuitRoutes.put(
  updateCircuitEndpoint.path,
  verifySession,
  validateAndParse({
    body: updateCircuitEndpoint.body,
    params: updateCircuitEndpoint.params,
  }),
  requireWritableMiddleware,
  updateCircuitMiddleware,
)


circuitRoutes.delete(
  deleteCircuitEndpoint.path,
  verifySession,
  validateAndParse({
    params: deleteCircuitEndpoint.params,
    body: deleteCircuitEndpoint.body,
  }),
  requireWritableMiddleware,
  deleteCircuitMiddleware,
)

circuitRoutes.post(
  validateCircuitEndpoint.path,
  verifySession,
  validateAndParse({
    params: validateCircuitEndpoint.params,
    body: validateCircuitEndpoint.body,
  }),
  validateCircuitMiddleware,
)

circuitRoutes.post(
  editCircuitEndpoint.path,
  verifySession,
  validateAndParse({
    params: editCircuitEndpoint.params,
    body: editCircuitEndpoint.body,
  }),
  requireWritableMiddleware,
  editCircuitMiddleware,
)

circuitRoutes.post(
  addComponentEndpoint.path,
  verifySession,
  validateAndParse({
    params: addComponentEndpoint.params,
    body: addComponentEndpoint.body,
  }),
  requireWritableMiddleware,
  addComponentMiddleware,
)

circuitRoutes.patch(
  updateComponentEndpoint.path,
  verifySession,
  validateAndParse({
    params: updateComponentEndpoint.params,
    body: updateComponentEndpoint.body,
  }),
  requireWritableMiddleware,
  updateComponentMiddleware,
)

circuitRoutes.delete(
  removeComponentEndpoint.path,
  verifySession,
  validateAndParse({
    params: removeComponentEndpoint.params,
    body: removeComponentEndpoint.body,
  }),
  requireWritableMiddleware,
  removeComponentMiddleware,
)

circuitRoutes.post(
  connectEndpoint.path,
  verifySession,
  validateAndParse({
    params: connectEndpoint.params,
    body: connectEndpoint.body,
  }),
  requireWritableMiddleware,
  connectMiddleware,
)

circuitRoutes.delete(
  disconnectEndpoint.path,
  verifySession,
  validateAndParse({
    params: disconnectEndpoint.params,
    body: disconnectEndpoint.body,
  }),
  requireWritableMiddleware,
  disconnectMiddleware,
)
