import { Request, Response, NextFunction } from 'express';
import { emergencyService } from '../services/emergency.service';
import { notificationService } from '../services/notification.service';
import { successResponse } from '../utils/apiResponse';

export class EmergencyController {
  async getEmergencyData(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.params.token;
      const ipAddress = req.ip || 'unknown';
      const userAgent = req.headers['user-agent'] || 'unknown';

      const data = await emergencyService.getEmergencyData(token, ipAddress, userAgent);

      // Fire-and-forget notification to emergency contacts
      if (data.emergency_contacts && data.emergency_contacts.length > 0) {
        notificationService
          .notifyEmergencyContacts(
            data.emergency_contacts.map((c) => ({ name: c.name, phone: c.phone })),
            data.full_name
          )
          .catch((err) => console.error('Notification failed:', err));
      }

      successResponse(res, data, 'Emergency data retrieved');
    } catch (error) {
      next(error);
    }
  }
}

export const emergencyController = new EmergencyController();
