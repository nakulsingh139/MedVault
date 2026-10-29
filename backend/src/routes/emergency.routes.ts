import { Router } from 'express';
import { emergencyController } from '../controllers/emergency.controller';
import { emergencyRateLimiter } from '../middleware/rateLimiter';

const router = Router();

// PUBLIC endpoint - no auth required
router.get(
  '/:token',
  emergencyRateLimiter,
  (req, res, next) => emergencyController.getEmergencyData(req, res, next)
);

export default router;
