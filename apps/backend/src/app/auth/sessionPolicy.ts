import { HttpStatusEnum, ErrorCodeEnum } from "../common/constants"
import { REQUEST_HEADER, REQUEST_VALUE } from "@galvanica/common/constants"
import { AppError } from "../common/error"
import { ErrorLog } from "../common/errorContext";
import type { CookieOptions, RequestHandler } from "express";

export const SessionPolicy = (() => {
  const sessionCookieOptions = (production: boolean): CookieOptions => ({
    httpOnly: true,
    secure: production,
    sameSite: "lax",
    path: "/",
  });

  const sessionCookieName = (secure: boolean) =>
    secure ? "__Host-galvanica-session" : "galvanica-session";

  const readSessionCookie = (
    header: string | undefined,
    name: string,
  ): string | null => {
    const values = (header ?? "")
      .split(";")
      .map((part) => part.trim())
      .filter((part) => part.startsWith(`${name}=`));
    if (values.length !== 1) return null;
    const value = values[0].slice(name.length + 1);
    return /^[a-f0-9]{64}$/.test(value) ? value : null;
  };

  const createRequestProtection =
    (production: boolean): RequestHandler =>
    (req, res, next) => {
      try {
        res.setHeader("Cache-Control", "no-store");
        if (production && !req.secure) {
          throw new AppError("HTTPS required", HttpStatusEnum.BadRequest, ErrorCodeEnum.REQUEST_REJECTED)
        }
        if (production)
          res.setHeader("Strict-Transport-Security", "max-age=31536000");
        const fetchSite = req.get("Sec-Fetch-Site");
        if (fetchSite === "cross-site" || fetchSite === "same-site") {
          throw new AppError("Cross-origin requests are not allowed", HttpStatusEnum.Forbidden, ErrorCodeEnum.REQUEST_REJECTED)
        }
        if (!req.host) throw new AppError("Missing request host", HttpStatusEnum.BadRequest, ErrorCodeEnum.REQUEST_REJECTED)
        const allowedOrigin = new URL(`${req.protocol}://${req.host}`).origin
        const origin = req.get("origin");
        if (origin !== undefined && origin !== allowedOrigin) {
          throw new AppError("Origin not allowed", HttpStatusEnum.Forbidden, ErrorCodeEnum.REQUEST_REJECTED)
        }
        if (
          !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
          (!origin ||
            origin !== allowedOrigin ||
            req.get(REQUEST_HEADER) !== REQUEST_VALUE)
        ) {
          throw new AppError("Invalid request origin or CSRF header", HttpStatusEnum.Forbidden, ErrorCodeEnum.REQUEST_REJECTED)
        }
        next();
      } catch (error) {
        console.error("Failed to enforce request protection", ErrorLog.errorContext(req, error))
        next(error)
      }
    };

  return { sessionCookieOptions, sessionCookieName, readSessionCookie, createRequestProtection }
})()
