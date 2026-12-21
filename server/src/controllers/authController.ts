import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import type {
  ApiSuccessResponse,
  AuthResponse,
  CreateAdminPayload,
  LoginPayload,
  RegisterPayload,
  SessionResponse,
} from "../../../shared/types";
import { isDatabaseConnected } from "../config/db";
import { env } from "../config/env";
import { inMemoryStore } from "../data/inMemoryStore";
import { User } from "../models/User";
import { AppError, asyncHandler } from "../middleware/errorHandler";
import {
  clearAuthCookie,
  setAuthCookie,
  signAuthToken,
} from "../utils/jwt";

// Precomputed dummy bcrypt hash to keep invalid-email login timing consistent
const DUMMY_PASSWORD_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEeO6N8a8R9vXWQ0mV5k6v/5hB7tN5Q7R3K";

function isValidEmail(email: string): boolean {
  return email.length <= 120 && /^\S+@\S+\.\S+$/.test(email);
}

export const register = asyncHandler(
  async (
    req: Request<object, unknown, Partial<RegisterPayload>>,
    res: Response<ApiSuccessResponse<AuthResponse>>
  ): Promise<void> => {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const company =
      typeof req.body.company === "string" ? req.body.company.trim() : "";

    const errors: Record<string, string> = {};
    if (name.length < 2 || name.length > 80) {
      errors.name = "Full name must be between 2 and 80 characters.";
    }
    if (!isValidEmail(email)) errors.email = "Please enter a valid email address.";
    if (company.length > 120) {
      errors.company = "Company name cannot exceed 120 characters.";
    }
    if (password.length < 8 || password.length > 72) {
      errors.password = "Password must be between 8 and 72 characters.";
    }

    if (Object.keys(errors).length > 0) {
      throw new AppError(
        Object.values(errors)[0] || "Invalid registration details.",
        400,
        errors
      );
    }

    if (isDatabaseConnected()) {
      const existing = await User.findOne({ email });
      if (existing) {
        throw new AppError("An account with this email already exists.", 409, {
          email: "Email is already registered.",
        });
      }

      const user = await User.create({
        name,
        email,
        password,
        company,
        role: "user",
      });

      const token = signAuthToken(String(user._id), user.role);
      setAuthCookie(res, token);

      res.status(201).json({
        success: true,
        message: "Account created successfully.",
        data: {
          user: user.toAuthUser(),
        },
      });
      return;
    }

    if (env.hasExplicitMongodbUri) {
      throw new AppError(
        "Database connection is currently unavailable, so your account could not be created. Please try again shortly.",
        503
      );
    }

    const existingMem = inMemoryStore.findUserByEmail(email);
    if (existingMem) {
      throw new AppError("An account with this email already exists.", 409, {
        email: "Email is already registered.",
      });
    }

    const memUser = await inMemoryStore.createUser({
      name,
      email,
      password,
      company,
    });
    const token = signAuthToken(memUser._id, memUser.role);
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      message: "Account created successfully.",
      data: {
        user: memUser.toAuthUser(),
      },
    });
  }
);

export const createAdmin = asyncHandler(
  async (
    req: Request<object, unknown, Partial<CreateAdminPayload>>,
    res: Response<ApiSuccessResponse<AuthResponse>>
  ): Promise<void> => {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    const errors: Record<string, string> = {};
    if (name.length < 2 || name.length > 80) {
      errors.name = "Full name must be between 2 and 80 characters.";
    }
    if (!isValidEmail(email)) errors.email = "Please enter a valid email address.";
    if (password.length < 12 || password.length > 72) {
      errors.password = "Admin password must be between 12 and 72 characters.";
    }

    if (Object.keys(errors).length > 0) {
      throw new AppError(
        Object.values(errors)[0] || "Invalid administrator details.",
        400,
        errors
      );
    }

    if (!isDatabaseConnected()) {
      throw new AppError(
        "Administrator accounts require an available database. Please try again shortly.",
        503
      );
    }

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError("An account with this email already exists.", 409, {
        email: "Email is already registered.",
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: "admin",
    });

    res.status(201).json({
      success: true,
      message: "Administrator account created successfully.",
      data: {
        user: user.toAuthUser(),
      },
    });
  }
);

export const login = asyncHandler(
  async (
    req: Request<object, unknown, Partial<LoginPayload>>,
    res: Response<ApiSuccessResponse<AuthResponse>>
  ): Promise<void> => {
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!isValidEmail(email) || !password || password.length > 72) {
      throw new AppError("Please provide both a valid email and password.", 400);
    }

    if (isDatabaseConnected()) {
      const user = await User.findOne({ email }).select("+password");
      if (!user) {
        await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
        throw new AppError("Invalid email or password.", 401);
      }

      if (!(await user.comparePassword(password))) {
        throw new AppError("Invalid email or password.", 401);
      }

      const token = signAuthToken(String(user._id), user.role);
      setAuthCookie(res, token);

      res.status(200).json({
        success: true,
        message: "Signed in successfully.",
        data: {
          user: user.toAuthUser(),
        },
      });
      return;
    }

    const memUser = inMemoryStore.findUserByEmail(email);
    if (!memUser) {
      await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
      throw new AppError("Invalid email or password.", 401);
    }

    if (!(await memUser.comparePassword(password))) {
      throw new AppError("Invalid email or password.", 401);
    }

    const token = signAuthToken(memUser._id, memUser.role);
    setAuthCookie(res, token);

    res.status(200).json({
      success: true,
      message: "Signed in successfully.",
      data: {
        user: memUser.toAuthUser(),
      },
    });
  }
);

export const logout = asyncHandler(
  async (req: Request, res: Response<ApiSuccessResponse<null>>): Promise<void> => {
    clearAuthCookie(res);
    res.status(200).json({
      success: true,
      message: "Signed out successfully.",
      data: null,
    });
  }
);

export const getSession = asyncHandler(
  async (
    req: Request,
    res: Response<ApiSuccessResponse<SessionResponse>>
  ): Promise<void> => {
    res.status(200).json({
      success: true,
      data: {
        user: req.user ? req.user.toAuthUser() : null,
      },
    });
  }
);

export const getMe = asyncHandler(
  async (
    req: Request,
    res: Response<ApiSuccessResponse<AuthResponse>>
  ): Promise<void> => {
    if (!req.user) {
      throw new AppError("Authentication required.", 401);
    }

    res.status(200).json({
      success: true,
      data: {
        user: req.user.toAuthUser(),
      },
    });
  }
);
