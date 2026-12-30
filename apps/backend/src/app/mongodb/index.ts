import { Db, MongoClient, ObjectId, type Filter } from "mongodb"
import { env } from "../initEnv"
import { AppErrors } from "../common/error"

export const client = new MongoClient(env.DB_URL, { serverSelectionTimeoutMS: 5000 })
export const MongoService = (() => {
  const getDB = () => client.db(env.DB_NAME)

  const createRecordDAL = <T extends { id: string, createdAt: string }>(getDB: () => Db, name: string) => {
    const collection = () => getDB().collection<TRecord<T>>(name)
    const key = (owner: ObjectId, id: string) => ({ owner, _id: new ObjectId(id) })
    return {
      collection, key,
      initIndexes: () => collection().createIndex({ owner: 1, "document.createdAt": -1 }),
      insert: async (owner: ObjectId, document: T) => {
        await collection().insertOne({ ...key(owner, document.id), document })
        return document
      },
      read: async (owner: ObjectId, id: string) => {
        const row = await collection().findOne(key(owner, id))
        if (!row) throw AppErrors.missing()
        return row.document
      },
      list: async (owner: ObjectId, { limit, offset, circuitId }: TFilter) => {
        const filter = { owner, ...(circuitId && { "document.circuitId": circuitId }) } as Filter<TRecord<T>>
        const rows = await collection().find(filter, { projection: { "document.data": 0, "document.messages": 0 } })
          .sort({ "document.createdAt": -1, _id: -1 }).skip(offset).limit(limit).toArray()
        return { items: rows.map(row => row.document), total: await collection().countDocuments(filter) }
      }
    }
  }

  return { getDB, createRecordDAL }
})()
type TRecord<T> = { owner: ObjectId, document: T }
type TFilter = { limit: number, offset: number, circuitId?: string }
