import type { RequestHandler } from "express";
import { AppError } from "./errorHandler";

export function requireDatabaseForProduction(
  isProduction: boolean,
  isConnected: () => boolean
): RequestHandler {
  return (_req, _res, next) => {
    if (isProduction && !isConnected()) {
      next(
        new AppError(
          "The service is temporarily unavailable. Please try again shortly.",
          503
        )
      );
      return;
    }

    next();
  };
}
