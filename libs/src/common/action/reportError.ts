import { empty, ok, type TEndpoint } from ".."
import { browserError } from "./schemas"

export const reportErrorAction = {
  method: "post",
  path: "/errors/browser",
  description: "Report a browser exception",
  params: empty,
  body: browserError,
  query: empty,
  output: ok
} satisfies TEndpoint
