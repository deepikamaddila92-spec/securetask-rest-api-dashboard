import { Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AuthenticatedRequest } from "../middleware/auth.js";
import { AppError } from "../utils/appError.js";
import { DataStore } from "../services/store.js";

// Helper to resolve the secret comfortably
const getSecret = (): string => {
  return process.env.JWT_SECRET || "fallback_high_security_token_secret_9988772277";
};

/**
 * Helper to package user model and cookie payload response
 */
const sendTokenResponse = (user: any, statusCode: number, res: Response) => {
  const token = jwt.sign(
    { id: user._id || user.id, role: user.role },
    getSecret(),
    { expiresIn: "7d" }
  );

  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || false,
    sameSite: "lax" as const,
  };

  res.cookie("token", token, cookieOptions);

  // Strip password for security dispatch
  const cleanUser = {
    id: user._id || user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };

  res.status(statusCode).json({
    status: "success",
    token,
    data: {
      user: cleanUser,
    },
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
export const register = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  const { name, email, password, role } = req.body;

  // Check if unique email already registered in Mongo or Memory Store
  const existingUser = await DataStore.findUserByEmail(email);
  if (existingUser) {
    return next(new AppError("Email has already been registered in our database.", 400));
  }

  // Pre-hash password with bcrypt for storage
  const passwordHash = await bcrypt.hash(password, 10);

  // Save profile records
  const newUser = await DataStore.createUser({
    name,
    email,
    passwordHash,
    role: role || "user", // Supports default role assignment
  });

  sendTokenResponse(newUser, 201, res);
};

/**
 * @desc    Log in an existing user
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
export const login = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  const { email, password } = req.body;

  // Query database profiles
  const user = await DataStore.findUserByEmail(email);
  if (!user) {
    return next(new AppError("Invalid registered credentials. Try again.", 401));
  }

  // Verify bcrypt integrity Match
  // In the memory store we return hashed password as `user.password`
  const passwordToCompare = user.password || user.passwordHash;
  const isMatch = await bcrypt.compare(password, passwordToCompare);
  if (!isMatch) {
    return next(new AppError("Invalid registered credentials. Try again.", 401));
  }

  sendTokenResponse(user, 200, res);
};

/**
 * @desc    GetCurrent User Profile
 * @route   GET /api/v1/auth/me
 * @access  Private (Requires login)
 */
export const getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  if (!req.user) {
    return next(new AppError("Unverified identity context.", 401));
  }
  
  res.status(200).json({
    status: "success",
    data: {
      user: req.user,
    },
  });
};

/**
 * @desc    Log out and clear session tokens
 * @route   POST /api/v1/auth/logout
 * @access  Private (Requires login)
 */
export const logout = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  res.cookie("token", "loggedout", {
    expires: new Date(Date.now() + 10 * 1000), // expires in 10 seconds
    httpOnly: true,
  });

  res.status(200).json({
    status: "success",
    message: "Logged out from system securely.",
  });
};
