import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { AppErrors } from "../../../common/error"
import { output, type TInput, type TOutput } from "./schema"

export const SetLayout = async (owner: ObjectId, { circuitId, ...body }: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(circuitId) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const graph = document.current
  const updates = new Map(body.placements.map(p => [p.reference, p]))
  if (updates.size !== body.placements.length) throw AppErrors.invalid("Duplicate layout reference")
  const placements = graph.layout.placements.map(p => {
    const replacement = updates.get(p.reference)
    updates.delete(p.reference)
    return replacement ?? p
  })
  if (updates.size) throw AppErrors.invalid("Unknown layout reference")
  const result = { ...graph, layout: { placements } }
  result.updatedAt = new Date().toISOString()
  signal?.throwIfAborted()
  const write = await circuitDAL.updateLayout(key, result)
  if (!write.matchedCount) throw AppErrors.conflict()
  return output.parse(await OperatingPoint.read(key, { ...document, current: result }, signal))
}
