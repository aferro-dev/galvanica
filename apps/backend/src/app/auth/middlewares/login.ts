import { ErrorLog } from "../../common/errorContext"
import argon2 from "argon2"
import { loginAction } from "@galvanica/auth/action"
import type { THandler } from "../../common/middleware"
import { SessionService } from "../session"
import { userDAL } from "../../initDB"
import { AuthErrors } from "../errors"

export const loginMiddleware: THandler<typeof loginAction> = async (req, res, next) => {
  try {
    const { body } = res.locals.input
    const account = await userDAL.byName(body.username)
    if (!account || !await argon2.verify(account.password, body.password)) throw AuthErrors.invalidCredentialsError()
    await SessionService.issueSession(req, res, account._id)
    const result = { user: { username: account.username, role: account.role }, chatEnabled: true }
    res.json(loginAction.output.parse(result))
  } catch (error) {
    console.error("Failed to sign in the user", ErrorLog.errorContext(req, error))
    next(error)
  }
}
