import { Router } from 'express';
import { sharingController } from '../controllers/sharing.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { grantAccessSchema } from '../validators/sharing.validator';

const router = Router();

router.use(authenticate);

// Patient routes
router.post(
  '/grant',
  authorize('patient'),
  validate(grantAccessSchema),
  (req, res, next) => sharingController.grantAccess(req, res, next)
);

router.delete(
  '/revoke/:id',
  authorize('patient'),
  (req, res, next) => sharingController.revokeAccess(req, res, next)
);

router.get(
  '/granted',
  authorize('patient'),
  (req, res, next) => sharingController.getGrantedAccess(req, res, next)
);

// Doctor routes
router.get(
  '/patients',
  authorize('doctor'),
  (req, res, next) => sharingController.getDoctorPatients(req, res, next)
);

router.get(
  '/patients/:userId',
  authorize('doctor'),
  (req, res, next) => sharingController.getPatientProfile(req, res, next)
);

export default router;
