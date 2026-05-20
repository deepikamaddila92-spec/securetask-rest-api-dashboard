import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/appError.js";

/**
 * Validates task payload for creation
 */
export const validateTaskCreate = (req: Request, res: Response, next: NextFunction): void => {
  const { title, description, status } = req.body;
  const errors: string[] = [];

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    errors.push("Task title is required.");
  }

  if (status && status !== "pending" && status !== "completed") {
    errors.push("Task status can only be 'pending' or 'completed'.");
  }

  if (errors.length > 0) {
    return next(new AppError(`Validation error: ${errors.join(" ")}`, 400));
  }

  req.body.title = title.trim();
  if (description) req.body.description = description.trim();
  next();
};

/**
 * Validates task payload for updates
 */
export const validateTaskUpdate = (req: Request, res: Response, next: NextFunction): void => {
  const { title, description, status } = req.body;
  const errors: string[] = [];

  if (title !== undefined && (typeof title !== "string" || title.trim().length === 0)) {
    errors.push("Task title cannot be empty if provided.");
  }

  if (status !== undefined && status !== "pending" && status !== "completed") {
    errors.push("Task status can only be 'pending' or 'completed'.");
  }

  if (errors.length > 0) {
    return next(new AppError(`Validation error: ${errors.join(" ")}`, 400));
  }

  if (title) req.body.title = title.trim();
  if (description) req.body.description = description.trim();
  next();
};
