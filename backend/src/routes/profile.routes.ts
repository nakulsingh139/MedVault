import { Router } from 'express';
import { profileController } from '../controllers/profile.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateProfileSchema, updateUserSchema } from '../validators/profile.validator';

const router = Router();

router.use(authenticate);

router.get('/', (req, res, next) => profileController.getProfile(req, res, next));
router.put('/', validate(updateProfileSchema), (req, res, next) => profileController.updateProfile(req, res, next));
router.put('/user', validate(updateUserSchema), (req, res, next) => profileController.updateUser(req, res, next));
router.get('/completeness', (req, res, next) => profileController.getCompleteness(req, res, next));

export default router;
