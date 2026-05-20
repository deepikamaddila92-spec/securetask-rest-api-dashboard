import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/appError.js";

/**
 * Validates registration payloads
 */
export const validateRegister = (req: Request, res: Response, next: NextFunction): void => {
  const { name, email, password } = req.body;
  const errors: string[] = [];

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    errors.push("Name is required and must be a valid string.");
  }

  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!email || typeof email !== "string" || !emailRegex.test(email.trim())) {
    errors.push("A valid email address is required.");
  }

  if (!password || typeof password !== "string" || password.length < 6) {
    errors.push("Password must be at least 6 characters long.");
  }

  if (errors.length > 0) {
    return next(new AppError(`Validation error: ${errors.join(" ")}`, 400));
  }

  // Sanitizing inputs
  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  next();
};

/**
 * Validates login payloads
 */
export const validateLogin = (req: Request, res: Response, next: NextFunction): void => {
  const { email, password } = req.body;
  const errors: string[] = [];

  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!email || typeof email !== "string" || !emailRegex.test(email.trim())) {
    errors.push("A valid email address is required.");
  }

  if (!password || typeof password !== "string" || password.length === 0) {
    errors.push("Password is required.");
  }

  if (errors.length > 0) {
    return next(new AppError(`Validation error: ${errors.join(" ")}`, 400));
  }

  req.body.email = email.trim().toLowerCase();
  next();
};
