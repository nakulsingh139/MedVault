import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/stats', (req, res, next) => adminController.getStats(req, res, next));
router.get('/users', (req, res, next) => adminController.getUsers(req, res, next));
router.patch('/users/:id/toggle', (req, res, next) => adminController.toggleUserStatus(req, res, next));
router.get('/activity', (req, res, next) => adminController.getRecentActivity(req, res, next));

export default router;
