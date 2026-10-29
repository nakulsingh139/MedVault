import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';

export function authorize(...roles: ('patient' | 'doctor' | 'admin')[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError('You do not have permission to perform this action', 403));
      return;
    }

    next();
  };
}
