import { z } from "zod"

export const id = z.string().regex(/^[a-f0-9]{24}$/)
export const byId = z.strictObject({ id })
export const empty = z.strictObject({})
export const ok = z.strictObject({ ok: z.literal(true) })
export const page = z.strictObject({
  limit: z.coerce.number().int().min(1).default(30),
  offset: z.coerce.number().int().nonnegative().default(0)
})
export type TEndpoint = {
  method: "get" | "post" | "put" | "patch" | "delete"
  path: string
  description: string
  params: z.ZodObject
  body: z.ZodObject
  query: z.ZodObject
  output: z.ZodType
}

export type TInput<E extends TEndpoint> = z.ZodObject<Pick<E, "params" | "body" | "query">>

export const Http = (() => {
  const list = <S extends z.ZodType>(item: S) => z.object({ items: z.array(item), total: z.int() })

  const input = ({ params, body, query }: TEndpoint) =>
    z.strictObject({ params, body, query })

  const addParams = (path: string, params: Record<string, unknown>) =>
    path.replace(/:(\w+)/g, (_, key) => encodeURIComponent(String(params[key])))

  return { list, input, addParams }
})()
