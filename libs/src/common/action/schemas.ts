import { z } from "zod"
import { id } from ".."

const frame = z.string().regex(/^[\w.$@/-]+:\d+:\d+$/)
const identifier = z.string().regex(/^[\w.$-]+$/)
export const browserError = z.strictObject({
  type: identifier,
  property: identifier.optional(),
  frames: z.array(frame),
  components: z.array(identifier),
  circuitId: id.optional(),
})
export type TBrowserError = z.output<typeof browserError>
