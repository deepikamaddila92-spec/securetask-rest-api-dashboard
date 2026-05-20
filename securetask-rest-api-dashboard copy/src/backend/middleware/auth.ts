import { Request, Response, NextFunction, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/appError.js";
import { DataStore } from "../services/store.js";

// Safe JWT Secret fallback to handle missing env variables smoothly
const getJwtSecret = (): string => {
  return process.env.JWT_SECRET || "fallback_high_security_token_secret_9988772277";
};

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
    role: "admin" | "user";
  };
}

/**
 * Ensures user is authenticated via Bearer headers or cookies
 */
export const protect = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  let token: string | undefined;

  // 1. Extract from Authorization Header
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  } 
  // 2. Extract from Cookies
  else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return next(new AppError("You are not logged in. Please authenticate to gain access.", 401));
  }

  try {
    // Verify digital signature
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret) as { id: string; role: string; iat: number; exp: number };

    // Find active user from Mongoose or fallback in-memory adapter
    const currentUser = await DataStore.findUserById(decoded.id);
    if (!currentUser) {
      return next(new AppError("The user belonging to this token no longer exists.", 401));
    }

    // Attach authenticated identity to custom request context
    req.user = {
      id: currentUser._id || currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
      role: currentUser.role,
    };

    next();
  } catch (error) {
    return next(new AppError("Invalid or expired authentication credentials. Please sign in again.", 401));
  }
};

/**
 * Restricts access to specific role tiers
 */
export const restrictTo = (...allowedRoles: Array<"admin" | "user">) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError("Access denied. You do not have permission to execute this operation.", 403));
    }
    next();
  };
};
