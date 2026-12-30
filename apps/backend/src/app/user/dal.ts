import { Db, ObjectId } from "mongodb"
import argon2 from "argon2"
import { RoleEnum } from "@galvanica/user/constants"
import { COLLECTIONS } from "@galvanica/common/constants"
import { env } from "../initEnv"

type TUserDBDocument = { username: string, password: string, role: RoleEnum }
export const createUserDAL = (getDB: () => Db) => {
  const users = () => getDB().collection<TUserDBDocument>(COLLECTIONS.USER)
  return {
    create: async (username: string, password: string) => {
      const role = RoleEnum.User
      const result = await users().insertOne({ username, role, password: await argon2.hash(password) })
      return { _id: result.insertedId, username, role }
    },
    byName: (username: string) => users().findOne({ username }),
    byId: (_id: ObjectId) => users().findOne({ _id }, { projection: { _id: 1, role: 1, username: 1 } }),
    initIndexes: async () => {
      await users().createIndex({ username: 1 }, { unique: true })
      const username = env.ADMIN_NAME
      if (!await users().findOne({ username })) {
        await users().updateOne({ username }, { $setOnInsert: {
          username, password: await argon2.hash(env.ADMIN_PASSWORD), role: RoleEnum.Admin
        } }, { upsert: true })
      }
    }
  }
}
