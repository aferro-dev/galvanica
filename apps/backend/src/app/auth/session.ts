import { randomBytes } from "node:crypto";
import type { Request, Response } from "express";
import type { ObjectId } from "mongodb";
import { env } from "../initEnv";
import { sessionDAL } from "../initDB";
import { SessionPolicy } from "./sessionPolicy";

export const SessionService = (() => {
  const options = SessionPolicy.sessionCookieOptions(env.NODE_ENV === "production");

  const name = SessionPolicy.sessionCookieName(options.secure === true);

  const lifetimeMs = 7 * 24 * 60 * 60 * 1000;

  const getSessionToken = (req: Request) =>
    SessionPolicy.readSessionCookie(req.headers.cookie, name);

  const clearSessionCookie = (res: Response) =>
    res.clearCookie(name, options);

  const issueSession = async (
    req: Request,
    res: Response,
    userId: ObjectId,
  ) => {
    const previous = getSessionToken(req);
    const token = randomBytes(32).toString("hex");
    await sessionDAL.create(token, userId, new Date(Date.now() + lifetimeMs));
    if (previous !== null) await sessionDAL.revoke(previous);
    res.cookie(name, token, { ...options, maxAge: lifetimeMs });
  };

  return { getSessionToken, clearSessionCookie, issueSession }
})()
