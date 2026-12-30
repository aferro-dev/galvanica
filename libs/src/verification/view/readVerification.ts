import { byId, empty, type TEndpoint } from "../../common"
import { report } from "./schemas"

export const readVerificationEndpoint = {
  method: "get",
  path: "/verification/:id",
  description: "Read a verification report",
  params: byId,
  body: empty,
  query: empty,
  output: report
} satisfies TEndpoint
