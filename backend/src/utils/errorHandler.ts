import { Request, Response, NextFunction } from 'express';
import { logger } from './logger.js';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  logger.error(`Error processing request ${req.method} ${req.path}`, {
    error: err.message,
    stack: err.stack,
  });

  const statusCode = err instanceof AppError ? err.statusCode : 500;
  res.status(statusCode).json({
    error: true,
    message: err.message || 'Internal Server Error',
  });
};
