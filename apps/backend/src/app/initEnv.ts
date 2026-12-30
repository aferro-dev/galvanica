import { AppErrors } from "./common/error"
import dotenv from "dotenv"
import path from "node:path"
import { z } from "zod"

const workspace = path.resolve(__dirname, "../../../..")
const root = path.basename(workspace) === "dist" ? path.dirname(workspace) : workspace
dotenv.config({ path: path.join(root, ".env"), quiet: true })

const required = z.string().min(1)
const positive = z.coerce.number().int().positive()
const schema = z.object({
  REDIS_HOST: required, REDIS_PORT: positive,
  DB_URL: required, DB_NAME: required, ADMIN_NAME: required, ADMIN_PASSWORD: required,
  NODE_ENV: required,
  OPEN_AI_BASE_URL: z.url(), OPEN_AI_KEY: required, OPEN_AI_MODEL: required,
  OPEN_AI_REQUEST_TIMEOUT_MS: positive, OPEN_AI_MAX_OUTPUT_TOKENS: positive,
  OPEN_AI_COMPACT_THRESHOLD: positive,
  OPEN_ROUTER_KEY: required.optional(), OPEN_ROUTER_MODEL: required.optional()
})

export const env = (() => {
  const result = schema.safeParse(process.env)
  if (!result.success) throw AppErrors.from(result.error)
  return result.data
})()
