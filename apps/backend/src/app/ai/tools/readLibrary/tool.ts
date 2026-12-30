import type { ObjectId } from "mongodb"
import { circuitDAL } from "../../../initDB"
import { output, type TInput, type TOutput } from "./schema"

export const ReadLibrary = async (owner: ObjectId, _input: TInput): Promise<TOutput> => {
  const docs = await circuitDAL.readLibrary(owner)
  const items: TOutput["items"] = []
  const groups = new Map<string, TOutput["items"]>()
  for (const { current, folder } of docs) {
    const item = { ...current, folder }
    if (folder === null) items.push(item)
    else {
      const group = groups.get(folder)
      if (group) group.push(item)
      else groups.set(folder, [item])
    }
  }
  const folders = Array.from(groups, ([name, items]) => ({ name, items }))
  folders.sort((a, b) => a.name.localeCompare(b.name))
  return output.parse({ items, folders, total: docs.length })
}
