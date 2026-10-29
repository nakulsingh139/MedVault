import { Router } from 'express';
import { accessLogController } from '../controllers/accessLog.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', (req, res, next) => accessLogController.getLogs(req, res, next));

export default router;
