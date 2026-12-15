import type { NextFunction, Request, RequestHandler, Response } from "express";
import mongoose from "mongoose";
import type { ApiErrorResponse } from "../../../shared/types";
import { env } from "../config/env";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: Record<string, string>;

  constructor(
    message: string,
    statusCode = 500,
    errors?: Record<string, string>
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function asyncHandler<
  P = Record<string, string>,
  ResBody = unknown,
  ReqBody = unknown
>(
  fn: (
    req: Request<P, ResBody, ReqBody>,
    res: Response<ResBody>,
    next: NextFunction
  ) => Promise<void>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(
      fn(
        req as unknown as Request<P, ResBody, ReqBody>,
        res as unknown as Response<ResBody>,
        next
      )
    ).catch(next);
  };
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

interface MongoDuplicateError extends Error {
  code?: number;
  keyValue?: Record<string, unknown>;
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response<ApiErrorResponse>,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const fieldErrors: Record<string, string> = {};
    for (const [key, val] of Object.entries(err.errors)) {
      fieldErrors[key] = val.message;
    }
    res.status(400).json({
      success: false,
      message: Object.values(fieldErrors)[0] || "Validation failed",
      errors: fieldErrors,
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${String(err.value)}`,
    });
    return;
  }

  const mongoErr = err as MongoDuplicateError;
  if (mongoErr.code === 11000 && mongoErr.keyValue) {
    const field = Object.keys(mongoErr.keyValue)[0] || "field";
    res.status(409).json({
      success: false,
      message: `An entry with this ${field} already exists.`,
      errors: { [field]: `Duplicate ${field}` },
    });
    return;
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    res.status(401).json({
      success: false,
      message: "Your session has expired or is invalid. Please sign in again.",
    });
    return;
  }

  if (env.isProd) {
    console.error(`[Server Error] ${err.name}: ${err.message}`);
  } else {
    console.error("[Server Error]", err);
  }
  res.status(500).json({
    success: false,
    message: "Internal server error. Please try again later.",
  });
}
