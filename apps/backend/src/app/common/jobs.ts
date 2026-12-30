import { ObjectId, type Db } from "mongodb"
import { JobEnum as Status } from "@galvanica/simulation/constants"
import type { TJob } from "@galvanica/simulation/view"
import { MongoService } from "../mongodb"
import { Queue, QueueEvents, Worker } from "bullmq"
import { env } from "../initEnv"
import { ErrorCodeEnum, HttpStatusEnum } from "./constants"
import { AppError, AppErrors } from "./error"

export const JobService = (() => {
  const running = new Map<string, AbortController>()

  const stamp = () => ({ id: new ObjectId().toHexString(), createdAt: new Date().toISOString() })

  const createJobDAL = <T extends TJob, P>(getDB: () => Db, name: string) => {
    const records = MongoService.createRecordDAL<T>(getDB, name)
    const finish = async (owner: ObjectId, value: T) => {
      await records.collection().replaceOne({ ...records.key(owner, value.id), "document.status": Status.Running }, { owner, document: value })
    }
    type TWork = { ownerId: string, id: string, payload: P }
    const connection = { host: env.REDIS_HOST, port: env.REDIS_PORT }
    const queueName = [env.DB_NAME, name].join("-")
    let queue: Queue<TWork, void, string, TWork, void, string>
    let events: QueueEvents
    const fail = async (owner: ObjectId, value: T, error: unknown) => {
      const failure = AppErrors.from(error)
      console.error("Failed to process queued operation", name, value.id, failure.message)
      await finish(owner, { ...value, status: Status.Failed })
    }
    const init = async (execute: (payload: P, signal: AbortSignal) => Promise<Partial<T>>) => {
      queue = new Queue<TWork, void, string, TWork, void, string>(queueName, { connection })
      events = new QueueEvents(queueName, { connection })
      const worker = new Worker<TWork>(queueName, async ({ data }) => {
        const owner = new ObjectId(data.ownerId)
        const controller = new AbortController()
        running.set(data.id, controller)
        try {
          const value = await records.read(owner, data.id)
          if (value.status !== Status.Running) return
          try {
            const result = await execute(data.payload, controller.signal)
            await finish(owner, { ...value, ...result, status: Status.Completed })
          } catch (error) {
            if (!controller.signal.aborted) await fail(owner, value, error)
          }
        } finally {
          running.delete(data.id)
        }
      }, { connection })
      const log = (error: Error) => console.error("Queue connection failed", name, AppErrors.from(error).errorId)
      queue.on("error", log)
      events.on("error", log)
      worker.on("error", log)
      worker.on("failed", (_, error) => AppErrors.from(error))
      await Promise.all([queue.waitUntilReady(), events.waitUntilReady(), worker.waitUntilReady()])
    }
    const cancel = async (owner: ObjectId, id: string) => {
      const job = await records.read(owner, id)
      if (job.status === Status.Running) {
        await finish(owner, { ...job, status: Status.Cancelled })
        running.get(id)?.abort()
      }
      return records.read(owner, id)
    }
    const start = async (owner: ObjectId, value: T, payload: P) => {
      await records.insert(owner, value)
      try {
        await queue.add(name, { ownerId: owner.toHexString(), id: value.id, payload }, {
          jobId: value.id, removeOnComplete: true, removeOnFail: true
        })
        return value
      } catch (error) {
        await fail(owner, value, error)
        throw AppErrors.from(error)
      }
    }
    const wait = async (owner: ObjectId, id: string) => {
      const current = await records.read(owner, id)
      if (current.status !== Status.Running) return current
      const job = await queue.getJob(id)
      if (job) {
        try {
          await job.waitUntilFinished(events)
        } catch (error) {
          const result = await records.read(owner, id)
          if (result.status === Status.Running) throw AppErrors.from(error)
          return result
        }
      }
      return records.read(owner, id)
    }
    const waitForResult = async (owner: ObjectId, id: string, signal?: AbortSignal) => {
      signal?.throwIfAborted()
      let result: T
      if (signal) {
        result = await new Promise<T>((resolve, reject) => {
          const abort = () => reject(signal.reason)
          signal.addEventListener("abort", abort, { once: true })
          void wait(owner, id).then(resolve, reject).finally(() => signal.removeEventListener("abort", abort))
        })
      } else result = await wait(owner, id)
      if (result.status === Status.Failed) {
        throw new AppError("Queued operation failed", HttpStatusEnum.InternalServerError, ErrorCodeEnum.INTERNAL)
      }
      return result
    }
    return { ...records, start, init, cancel, wait: waitForResult }
  }

  return { stamp, createJobDAL }
})()
