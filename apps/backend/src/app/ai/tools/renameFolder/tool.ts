import { AppErrors } from "../../../common/error"
import type { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const RenameFolder = async (owner: ObjectId, { previousName, name }: TInput): Promise<TOutput> => {
  const write = await circuitDAL.renameFolder(owner, previousName, name)
  if (!write.matchedCount) throw AppErrors.missing()
  return output.parse({ name })
}
