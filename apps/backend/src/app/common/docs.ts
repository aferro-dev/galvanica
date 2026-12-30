import { Http } from "@galvanica/common"
import { API_PREFIX } from "@galvanica/common/constants"
import * as endpoints from "@galvanica/common/registry"
import { z } from "zod"

export const documentation = Object.entries(endpoints).map(([name, endpoint]) => ({
  name, method: endpoint.method.toUpperCase(), path: API_PREFIX + endpoint.path, description: endpoint.description,
  input: z.toJSONSchema(Http.input(endpoint), { io: "input" }), output: z.toJSONSchema(endpoint.output)
}))
