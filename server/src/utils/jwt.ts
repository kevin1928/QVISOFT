import type { CookieOptions, Response } from "express";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { UserRole } from "../../../shared/types";

export const AUTH_COOKIE_NAME = "qvisoft_token";

export interface TokenPayload extends JwtPayload {
  userId: string;
  role: UserRole;
}

function getCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: env.isProd && env.crossSiteCookies ? "none" : "lax",
    secure: env.isProd,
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
  token: string
): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, getCookieOptions());
}
