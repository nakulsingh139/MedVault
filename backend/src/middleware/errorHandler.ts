import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import config from '../config';
import { logger } from '../utils/logger';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  logger.error('Unhandled error', {
    message: err.message,
    stack: err.stack,
    name: err.name,
  });

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors,
    });
    return;
  }

  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      message: 'Token expired',
    });
    return;
  }

  if (err.name === 'MulterError') {
    let message = 'File upload error';
    if (err.message === 'File too large') {
      message = 'File size exceeds the 10MB limit';
    }
    res.status(400).json({
      success: false,
      message,
    });
    return;
  }

  // Default: 500 Internal Server Error
  res.status(500).json({
    success: false,
    message: config.isProduction
      ? 'Internal server error'
      : err.message || 'Internal server error',
    ...(config.isDevelopment && { stack: err.stack }),
  });
}
