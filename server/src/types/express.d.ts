import type { AuthUser, UserRole } from "../../../shared/types";

export interface RequestUser {
  _id: unknown;
  role: UserRole;
  toAuthUser(): AuthUser;
}

declare global {
  namespace Express {
    interface Request {
      user?: RequestUser;
    }
  }
}

export {};
