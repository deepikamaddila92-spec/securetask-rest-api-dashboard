import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/appError.js";

/**
 * Centered error handler middleware for Express REST guidelines
 */
export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  // MongoDB validation errors, CastErrors, JSONWebTokenErrors
  let formattedError = { ...err };
  formattedError.message = err.message;

  if (err.name === "CastError") {
    const message = `Invalid path ID format: ${err.value}`;
    err.statusCode = 400;
    formattedError = new AppError(message, 400);
  }

  if (err.code === 11000) {
    const value = Object.keys(err.keyValue || {}).join(", ");
    const message = `Duplicate value error on field(s): ${value}. Please use another value!`;
    err.statusCode = 400;
    formattedError = new AppError(message, 400);
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors || {}).map((el: any) => el.message);
    const message = `Input validations failed: ${messages.join(". ")}`;
    err.statusCode = 400;
    formattedError = new AppError(message, 400);
  }

  if (err.name === "JsonWebTokenError") {
    formattedError = new AppError("Invalid digital signature token. Please authenticate again.", 401);
  }

  if (err.name === "TokenExpiredError") {
    formattedError = new AppError("Authentication token expired. Please log in again.", 401);
  }

  // Response Dispatcher
  const statusCode = formattedError.statusCode || err.statusCode || 500;
  const status = formattedError.status || err.status || "error";
  const message = formattedError.message || err.message || "An unexpected system interrupt occurred.";

  res.status(statusCode).json({
    status,
    message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};
