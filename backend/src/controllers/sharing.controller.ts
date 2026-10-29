import { Request, Response, NextFunction } from 'express';
import { sharingService } from '../services/sharing.service';
import { successResponse } from '../utils/apiResponse';

export class SharingController {
  async grantAccess(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await sharingService.grantAccess(req.user!.userId, req.body);
      successResponse(res, result, result.message, 201);
    } catch (error) {
      next(error);
    }
  }

  async revokeAccess(req: Request, res: Response, next: NextFunction) {
    try {
      const accessId = parseInt(req.params.id);
      const result = await sharingService.revokeAccess(req.user!.userId, accessId);
      successResponse(res, result, result.message);
    } catch (error) {
      next(error);
    }
  }

  async getGrantedAccess(req: Request, res: Response, next: NextFunction) {
    try {
      const accessList = await sharingService.getGrantedAccess(req.user!.userId);
      successResponse(res, accessList, 'Access list retrieved');
    } catch (error) {
      next(error);
    }
  }

  async getDoctorPatients(req: Request, res: Response, next: NextFunction) {
    try {
      const patients = await sharingService.getDoctorPatients(req.user!.userId);
      successResponse(res, patients, 'Patients retrieved');
    } catch (error) {
      next(error);
    }
  }

  async getPatientProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const patientUserId = parseInt(req.params.userId);
      const data = await sharingService.getPatientFullProfileForDoctor(
        req.user!.userId,
        patientUserId
      );
      successResponse(res, data, 'Patient profile retrieved');
    } catch (error) {
      next(error);
    }
  }
}

export const sharingController = new SharingController();
