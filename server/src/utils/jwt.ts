import type { CookieOptions, Response } from "express";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { UserRole } from "../../../shared/types";

export const AUTH_COOKIE_NAME = "qvisoft_token";

export interface TokenPayload extends JwtPayload {
  userId: string;
  role: UserRole;
}

type CookieRequestLike = {
  secure?: boolean;
  headers: Record<string, string | string[] | undefined>;
};

function getCookieOptions(req?: CookieRequestLike): CookieOptions {
  const isHttps =
    Boolean(req?.secure) ||
    req?.headers["x-forwarded-proto"] === "https" ||
    (env.isProd && env.crossSiteCookies);

  return {
    httpOnly: true,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
    path: "/",
  };
}

export function signAuthToken(userId: string, role: UserRole): string {
  const expiresIn = env.jwtExpiresIn as SignOptions["expiresIn"];
  return jwt.sign({ userId, role }, env.jwtSecret, { expiresIn });
}

export function verifyAuthToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwtSecret) as TokenPayload;
}

export function setAuthCookie(
  res: Response,
  token: string,
  req?: CookieRequestLike
): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getCookieOptions(req),
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

export function clearAuthCookie(res: Response, req?: CookieRequestLike): void {
  res.clearCookie(AUTH_COOKIE_NAME, getCookieOptions(req));
}
