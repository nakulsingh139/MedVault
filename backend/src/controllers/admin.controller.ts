import { Request, Response, NextFunction } from 'express';
import { adminService } from '../services/admin.service';
import { successResponse } from '../utils/apiResponse';

export class AdminController {
  async getStats(_req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await adminService.getStats();
      successResponse(res, stats, 'System statistics');
    } catch (error) {
      next(error);
    }
  }

  async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const search = req.query.search as string | undefined;
      const result = await adminService.getUsers(page, limit, search);
      successResponse(res, result.users, 'Users retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  async toggleUserStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = parseInt(req.params.id);
      const { is_active } = req.body;
      const user = await adminService.toggleUserStatus(userId, is_active);
      successResponse(res, user, `User ${is_active ? 'activated' : 'deactivated'}`);
    } catch (error) {
      next(error);
    }
  }

  async getRecentActivity(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const activity = await adminService.getRecentActivity(limit);
      successResponse(res, activity, 'Recent activity');
    } catch (error) {
      next(error);
    }
  }
}

export const adminController = new AdminController();
