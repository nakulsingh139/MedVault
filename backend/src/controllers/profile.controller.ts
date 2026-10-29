import { Request, Response, NextFunction } from 'express';
import { profileService } from '../services/profile.service';
import { successResponse } from '../utils/apiResponse';

export class ProfileController {
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const profile = await profileService.getProfile(req.user!.userId);
      successResponse(res, profile, 'Profile retrieved');
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const profile = await profileService.updateProfile(req.user!.userId, req.body);
      successResponse(res, profile, 'Profile updated');
    } catch (error) {
      next(error);
    }
  }

  async updateUser(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await profileService.updateUser(req.user!.userId, req.body);
      successResponse(res, user, 'User updated');
    } catch (error) {
      next(error);
    }
  }

  async getCompleteness(req: Request, res: Response, next: NextFunction) {
    try {
      const percentage = await profileService.getProfileCompleteness(req.user!.userId);
      successResponse(res, { completeness: percentage }, 'Profile completeness');
    } catch (error) {
      next(error);
    }
  }
}

export const profileController = new ProfileController();
