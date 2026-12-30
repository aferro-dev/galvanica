import { ErrorLog } from "../../common/errorContext"
import { registerAction } from "@galvanica/auth/action"
import type { THandler } from "../../common/middleware"
import { SessionService } from "../session"
import { userDAL } from "../../initDB"

export const registerMiddleware: THandler<typeof registerAction> = async (req, res, next) => {
  try {
    const { body } = res.locals.input
    const account = await userDAL.create(body.username, body.password)
    await SessionService.issueSession(req, res, account._id)
    const result = { user: { username: account.username, role: account.role }, chatEnabled: true }
    res.json(registerAction.output.parse(result))
  } catch (error) {
    console.error("Failed to register the user", ErrorLog.errorContext(req, error))
    next(error)
  }
}
