import type { TCircuitSnapshot, TElectricalState } from "../simulation/models/electricalState"
import type { Db, ObjectId } from "mongodb"
import { COLLECTIONS } from "@galvanica/common/constants"
import type { TStoredCircuit, TLibraryItem } from "@galvanica/circuit/view"
import type { TStoredMessage } from "../ai/models"

type TCircuitDBDocument = TCircuitSnapshot & { _id: ObjectId, owner: ObjectId, folder: string | null, automaticName?: boolean, messages: TStoredMessage[] }
type TKey = { _id: ObjectId, owner: ObjectId }

export const createCircuitDAL = (getDB: () => Db) => {
  const circuits = () => getDB().collection<TCircuitDBDocument>(COLLECTIONS.CIRCUIT)

  return {
    initIndexes: () => circuits().createIndex({ owner: 1, "current.updatedAt": -1 }),
    read: (key: TKey) => circuits().findOne(key, { projection: { current: 1, automaticName: 1, electrical: 1, electricalPending: 1 } }),
    create: (document: TCircuitDBDocument) => circuits().insertOne(document),
    remove: (key: TKey) => circuits().deleteOne(key),
    renameFolder: (owner: ObjectId, previousName: string, name: string) =>
      circuits().updateMany({ owner, folder: previousName }, { $set: { folder: name } }),
    organizeCircuit: (key: TKey, { name, folder, updatedAt }: Omit<TLibraryItem, "id">) =>
      circuits().updateOne(key, { $set: { "current.name": name, "current.updatedAt": updatedAt, automaticName: false, folder } }),
    readLibrary: (owner: ObjectId) => circuits().find({ owner }, {
      projection: { folder: 1, "current.id": 1, "current.name": 1, "current.updatedAt": 1 }
    }).sort({ "current.updatedAt": -1, _id: -1 }).toArray(),
    list: (owner: ObjectId, { limit, offset }: { limit: number, offset: number }) =>
      circuits().find({ owner }, { projection: { current: 1 } }).sort({ "current.updatedAt": -1, _id: -1 }).skip(offset).limit(limit).toArray(),
    count: (owner: ObjectId) => circuits().countDocuments({ owner }),
    updateElectrical: (key: TKey & { "current.updatedAt": string }, electrical: TElectricalState) =>
      circuits().updateOne(key, { $set: { electrical, electricalPending: false } }),
    updateLayout: (key: TKey, { layout, updatedAt }: Pick<TStoredCircuit, "layout" | "updatedAt">) =>
      circuits().updateOne(key, { $set: { "current.layout": layout, "current.updatedAt": updatedAt } }),
    addComponent: (key: TKey, component: TStoredCircuit["components"][number], placement: TStoredCircuit["layout"]["placements"][number], updatedAt: string) =>
      circuits().updateOne(key, { $push: { "current.components": component, "current.layout.placements": placement }, $set: { "current.updatedAt": updatedAt, electricalPending: true } }),
    connect: (key: TKey, wire: TStoredCircuit["connections"][number], updatedAt: string) =>
      circuits().updateOne(key, { $push: { "current.connections": wire }, $set: { "current.updatedAt": updatedAt, electricalPending: true } }),
    updateComponents: (key: TKey, { components, updatedAt }: Pick<TStoredCircuit, "components" | "updatedAt">) =>
      circuits().updateOne(key, { $set: { "current.components": components, "current.updatedAt": updatedAt, electricalPending: true } }),
    updateConnections: (key: TKey, { connections, updatedAt }: Pick<TStoredCircuit, "connections" | "updatedAt">) =>
      circuits().updateOne(key, { $set: { "current.connections": connections, "current.updatedAt": updatedAt, electricalPending: true } }),
    updateGraph: (key: TKey, { components, connections, layout, updatedAt }: Pick<TStoredCircuit, "components" | "connections" | "layout" | "updatedAt">) =>
      circuits().updateOne(key, { $set: {
        "current.components": components, "current.connections": connections, "current.layout": layout, "current.updatedAt": updatedAt, electricalPending: true
      } }),
    replaceCircuit: (key: TKey & { automaticName?: true }, current: TStoredCircuit) =>
      circuits().updateOne(key, { $set: { current, automaticName: false, electricalPending: true } })
  }
}
