import type { Request, Response } from "express";
import mongoose from "mongoose";
import type { ApiSuccessResponse, HealthResponse } from "../../../shared/types";
import { env } from "../config/env";
import { asyncHandler } from "../middleware/errorHandler";

const READY_STATE_MAP: Record<
  number,
  HealthResponse["database"]["state"]
> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

export const getHealth = asyncHandler(
  async (
    _req: Request,
    res: Response<ApiSuccessResponse<HealthResponse>>
  ): Promise<void> => {
    const readyState = mongoose.connection.readyState;
    let isHealthy = readyState === 1;

    if (isHealthy && mongoose.connection.db) {
      try {
        await mongoose.connection.db.admin().ping();
      } catch {
        isHealthy = false;
      }
    } else if (isHealthy) {
      isHealthy = false;
    }

    const payload: HealthResponse = {
      status: isHealthy ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      database: {
        state: READY_STATE_MAP[readyState] ?? "disconnected",
        readyState,
      },
    };

    res.status(isHealthy || !env.isProd ? 200 : 503).json({
      success: true,
      data: payload,
    });
  }
);
