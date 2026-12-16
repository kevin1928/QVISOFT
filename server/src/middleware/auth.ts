import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { isDatabaseConnected } from "../config/db";
import { inMemoryStore } from "../data/inMemoryStore";
import { User } from "../models/User";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "../utils/jwt";
import { AppError, asyncHandler } from "./errorHandler";

function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (typeof cookieToken === "string" && cookieToken.length > 0) {
    return cookieToken;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken.length > 0) {
      return bearerToken;
    }
  }

  return null;
}

export const protect = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const token = extractToken(req);
    if (!token) {
      throw new AppError("Authentication required. Please sign in.", 401);
    }

    const decoded = verifyAuthToken(token);
    if (isDatabaseConnected() && !mongoose.isValidObjectId(decoded.userId)) {
      throw new AppError("Invalid authentication session.", 401);
    }

    const user = isDatabaseConnected()
      ? await User.findById(decoded.userId)
      : inMemoryStore.findUserById(decoded.userId);

    if (!user) {
      throw new AppError("Account no longer exists. Please sign in again.", 401);
    }

    req.user = user;
    next();
  }
);

export const optionalAuth = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const token = extractToken(req);
    if (!token) {
      next();
      return;
    }

    try {
      const decoded = verifyAuthToken(token);
      const user = isDatabaseConnected()
        ? await User.findById(decoded.userId)
        : inMemoryStore.findUserById(decoded.userId);
      if (user) {
        req.user = user;
      }
    } catch {
      // Ignore invalid optional tokens on public endpoints
    }

    next();
  }
);

export function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    next(new AppError("Authentication required.", 401));
    return;
  }
  if (req.user.role !== "admin") {
    next(new AppError("Administrator privileges are required for this action.", 403));
    return;
  }
  next();
}
