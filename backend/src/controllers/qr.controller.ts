import { Request, Response, NextFunction } from 'express';
import { qrService } from '../services/qr.service';
import { successResponse } from '../utils/apiResponse';

export class QRController {
  async getQR(req: Request, res: Response, next: NextFunction) {
    try {
      const qr = await qrService.getQR(req.user!.userId);
      successResponse(res, qr, 'QR code retrieved');
    } catch (error) {
      next(error);
    }
  }

  async downloadQR(req: Request, res: Response, next: NextFunction) {
    try {
      const { qrBuffer, fileName } = await qrService.downloadQR(req.user!.userId);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.send(qrBuffer);
    } catch (error) {
      next(error);
    }
  }

  async regenerateQR(req: Request, res: Response, next: NextFunction) {
    try {
      const qr = await qrService.regenerateQR(req.user!.userId);
      successResponse(res, qr, 'QR code regenerated. Old QR is now invalid.');
    } catch (error) {
      next(error);
    }
  }

  async toggleQR(req: Request, res: Response, next: NextFunction) {
    try {
      const qr = await qrService.toggleQR(req.user!.userId, req.body.is_active);
      successResponse(res, qr, `QR code ${req.body.is_active ? 'activated' : 'deactivated'}`);
    } catch (error) {
      next(error);
    }
  }
}

export const qrController = new QRController();
