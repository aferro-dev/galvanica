import { empty, type TEndpoint } from "../../common"
import { session, registration } from "./schemas"

export const registerAction = {
  method: "post",
  path: "/auth/register",
  description: "Create account",
  params: empty,
  body: registration,
  query: empty,
  output: session
} satisfies TEndpoint
