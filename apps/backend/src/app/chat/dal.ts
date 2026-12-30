import { ObjectId, type Db } from "mongodb"
import { ReplyEnum } from "@galvanica/chat/constants"
import { COLLECTIONS } from "@galvanica/common/constants"
import type { TStoredMessage } from "../ai/models"
import { AppErrors } from "../common/error"

export type TStoredChat = { circuitId: string, messages: TStoredMessage[] }
type TRecord = { owner: ObjectId, messages?: TStoredMessage[] }

export const createChatDAL = (getDB: () => Db) => {
  const circuits = () => getDB().collection<TRecord>(COLLECTIONS.CIRCUIT)
  const key = (owner: ObjectId, id: string) => ({ owner, _id: new ObjectId(id) })
  const initIndexes = async () => {
    const previous = getDB().collection<{ owner: ObjectId, document: TStoredChat }>(COLLECTIONS.CHAT)
    for await (const row of circuits().find({ messages: { $exists: false } }, { projection: { owner: 1 } })) {
      const circuitId = row._id.toHexString()
      const records = await previous.find({ owner: row.owner, "document.circuitId": circuitId }).sort({ _id: 1 }).toArray()
      const messages = records.flatMap(record => record.document.messages).map(message => ({ ...message, circuitId }))
      await circuits().updateOne({ ...key(row.owner, circuitId), messages: { $exists: false } }, { $set: { messages } })
    }
  }
  const read = async (owner: ObjectId, circuitId: string): Promise<TStoredChat> => {
    const row = await circuits().findOne(key(owner, circuitId), { projection: { messages: 1 } })
    if (!row?.messages) throw AppErrors.missing()
    return { circuitId, messages: row.messages }
  }
  return {
    initIndexes, read,
    recoveryCandidates: () => circuits().find({
      "messages.status": { $in: [ReplyEnum.Running, ReplyEnum.Failed] }
    }, { projection: { owner: 1 } }),
    save: async (owner: ObjectId, document: TStoredChat, lastMessageId?: string | null) => {
      const filter = key(owner, document.circuitId)
      const expected = lastMessageId === undefined ? filter : {
        ...filter, $expr: { $eq: [{ $ifNull: [{ $arrayElemAt: ["$messages.id", -1] }, null] }, lastMessageId] }
      }
      const result = await circuits().updateOne(expected, { $set: { messages: document.messages } })
      if (!result.matchedCount) throw AppErrors.conflict()
    }
  }
}
