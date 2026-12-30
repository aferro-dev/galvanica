import { empty, type TEndpoint } from "../../common"
import { session, credentials } from "./schemas"

export const loginAction = {
  method: "post",
  path: "/auth/login",
  description: "Sign in",
  params: empty,
  body: credentials,
  query: empty,
  output: session
} satisfies TEndpoint
