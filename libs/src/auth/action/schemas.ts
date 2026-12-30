import { z } from "zod"
import { RoleEnum } from "../../user/constants"

export const session = z.object({ chatEnabled: z.boolean(), user: z.object({ username: z.string(), role: z.nativeEnum(RoleEnum) }) })
export const credentials = z.strictObject({ username: z.string().min(1), password: z.string().min(1) })
export const registration = credentials.extend({
  username: z.string().trim().min(1),
  confirmPassword: z.string().min(1)
}).refine(body => body.password === body.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" })
