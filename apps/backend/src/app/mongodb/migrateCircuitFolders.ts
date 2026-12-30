import { ObjectId, type Db } from "mongodb"
import { COLLECTIONS } from "@galvanica/common/constants"
import { AppErrors } from "../common/error"

export const MigrateCircuitFolders = async (db: Db) => {
  const circuits = db.collection<{ owner: ObjectId, folderId?: string | null, folder?: string | null }>(COLLECTIONS.CIRCUIT)
  const pending = circuits.find({ folder: { $exists: false } }, { projection: { owner: 1, folderId: 1 } })
  for await (const { _id, owner, folderId } of pending) {
    let folder: string | null = null
    if (folderId) {
      const previous = await db.collection<{ owner: ObjectId, name: string }>("folder")
        .findOne({ _id: new ObjectId(folderId), owner })
      if (!previous) throw AppErrors.missing()
      folder = previous.name
    }
    await circuits.updateOne({ _id, owner, folder: { $exists: false } }, { $set: { folder }, $unset: { folderId: "" } })
  }
}
