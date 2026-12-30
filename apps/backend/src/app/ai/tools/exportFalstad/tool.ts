import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { Falstad } from "../../../schematic/services/falstad"
import { output, type TInput, type TOutput } from "./schema"

export const ExportFalstad = async (owner: ObjectId, params: TInput): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(params.circuitId) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const result = Falstad.serialize(document.current)
  return output.parse(result)
}
