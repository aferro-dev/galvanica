import { z } from "zod"
import { empty, id, type TEndpoint } from "../../common"
import { target } from "../../measurement/action"
import { report } from "../view"

export const verifyCircuitBody = z.strictObject({ simulationId: id, targets: z.array(target).min(1) })

export const verifyCircuitEndpoint = {
  method: "post",
  path: "/verification",
  description: "Verify measurements with absolute tolerances in SI units",
  params: empty,
  body: verifyCircuitBody,
  query: empty,
  output: report
} satisfies TEndpoint
