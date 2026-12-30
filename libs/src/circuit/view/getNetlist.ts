import { z } from "zod"
import { byId, empty, type TEndpoint } from "../../common"

export const getNetlistOutput = z.object({ netlist: z.string() })

export const getNetlistEndpoint = {
  method: "get",
  path: "/circuit/:id/netlist",
  description: "Compile the operating point netlist",
  params: byId,
  body: empty,
  query: empty,
  output: getNetlistOutput
} satisfies TEndpoint
