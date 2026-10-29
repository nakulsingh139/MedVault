import { Request, Response, NextFunction } from 'express';
import { accessLogService } from '../services/accessLog.service';
import { successResponse } from '../utils/apiResponse';

export class AccessLogController {
  async getLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = {
        access_type: req.query.access_type as string | undefined,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      };

      const result = await accessLogService.getLogs(req.user!.userId, filters);
      successResponse(res, result.logs, 'Access logs retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }
}

export const accessLogController = new AccessLogController();
