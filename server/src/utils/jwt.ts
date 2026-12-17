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
  const forwardedProto = String(req?.headers["x-forwarded-proto"] || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  const isHttps = Boolean(req?.secure) || forwardedProto === "https";
  const useCrossSite = env.isProd && env.crossSiteCookies && isHttps;

  return {
    httpOnly: true,
    sameSite: useCrossSite ? "none" : "lax",
    secure: isHttps,
    path: "/",
  };
}

export function signAuthToken(userId: string, role: UserRole): string {
  const expiresIn = env.jwtExpiresIn as SignOptions["expiresIn"];
  return jwt.sign({ userId, role }, env.jwtSecret, {
    algorithm: "HS256",
    expiresIn,
  });
}

export function verifyAuthToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwtSecret, {
    algorithms: ["HS256"],
  }) as TokenPayload;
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
