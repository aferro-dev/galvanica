import type { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const ListCircuits = async (owner: ObjectId, query: TInput): Promise<TOutput> => {
  const docs = await circuitDAL.list(owner, query)
  const result = { items: docs.map(doc => doc.current), total: await circuitDAL.count(owner) }
  return output.parse(result)
}
