import { OperatingPoint } from "../../../simulation/services/operatingPoint"
import { AppErrors } from "../../../common/error"
import { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { DrawSchematic } from "../../../schematic/services/draw"
import { output, type TInput, type TOutput } from "./schema"

export const ReadSchematic = async (owner: ObjectId, params: TInput, signal?: AbortSignal): Promise<TOutput> => {
  const key = { owner, _id: new ObjectId(params.circuitId) }
  const document = await circuitDAL.read(key)
  if (!document) throw AppErrors.missing()
  const result = DrawSchematic(await OperatingPoint.read(key, document, signal))
  return output.parse(result)
}
