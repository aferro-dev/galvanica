import { createHash } from "node:crypto";
import { Db, ObjectId } from "mongodb";
import { COLLECTIONS } from "@galvanica/common/constants";

type TSessionDBDocument = {
  _id: string;
  userId: ObjectId;
  createdAt: Date;
  expiresAt: Date;
};
export const createSessionDAL = (getDB: () => Db) => {
  const hashSessionToken = (token: string) =>
    createHash("sha256").update(token).digest("hex");
  const collection = () =>
    getDB().collection<TSessionDBDocument>(COLLECTIONS.SESSION);
  return {
    initIndexes: () =>
      collection().createIndexes([
        { key: { expiresAt: 1 }, expireAfterSeconds: 0 },
        { key: { userId: 1 } },
      ]),
    create: (token: string, userId: ObjectId, expiresAt: Date) =>
      collection().insertOne({
        _id: hashSessionToken(token),
        userId,
        expiresAt,
        createdAt: new Date(),
      }),
    findActive: (token: string) =>
      collection().findOne({
        _id: hashSessionToken(token),
        expiresAt: { $gt: new Date() },
      }),
    revoke: (token: string) =>
      collection().deleteOne({ _id: hashSessionToken(token) }),
    revokeByUser: (userId: ObjectId) => collection().deleteMany({ userId }),
  };
};
