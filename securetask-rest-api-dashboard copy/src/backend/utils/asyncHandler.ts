import { Request, Response, NextFunction, RequestHandler } from "express";

/**
 * Wraps asynchronous Express route handlers and forwards errors to the next middleware
 */
export const asyncHandler = (fn: Function): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
