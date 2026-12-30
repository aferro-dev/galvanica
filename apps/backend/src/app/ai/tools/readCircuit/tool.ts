import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const ReadCircuit = async (owner: ObjectId, params: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(params.id) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  return output.parse(await OperatingPoint.read(key, document, signal))
}
