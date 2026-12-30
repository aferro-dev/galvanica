import { z } from "zod"
import { id, page } from "../../common"
import { AnalysisEnum as A, JobEnum } from "../constants"
import { reference } from "../../circuit/view"

const positive = z.number().positive()
export const analysis = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal(A.Op) }),
  z.strictObject({ type: z.literal(A.Ac), startFrequency: positive, stopFrequency: positive, pointsPerDecade: z.int().min(1) }),
  z.strictObject({ type: z.literal(A.Dc), source: reference, start: z.number(), stop: z.number(), step: z.number() }),
  z.strictObject({ type: z.literal(A.Tran), step: positive, stop: positive })
])
export const analysisForm = analysis.refine(value => {
  switch (value.type) {
    case A.Ac: return Math.log10(value.stopFrequency / value.startFrequency) * value.pointsPerDecade >= 1
    case A.Tran: return value.stop >= value.step
    case A.Dc: return value.step !== 0 && (value.stop - value.start) / value.step >= 1
    case A.Op: return true
  }
})
export const request = z.strictObject({ circuitId: id, analysis })
export const filter = page.extend({ circuitId: id.optional(),  })
export const job = request.extend({
  id, status: z.nativeEnum(JobEnum), createdAt: z.iso.datetime()
}).strip()

export const signal = z.object({ name: z.string(), unit: z.string() })
export const data = z.object({
  axis: signal.extend({ values: z.array(z.number()) }),
  signals: z.array(signal.extend({ values: z.array(z.number()), imaginary: z.array(z.number()).nullable() }))
})
export type TAnalysis = z.infer<typeof analysis>
export type TData = z.infer<typeof data>
export type TJob = z.infer<typeof job>
