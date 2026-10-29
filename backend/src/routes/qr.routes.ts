import { Router } from 'express';
import { qrController } from '../controllers/qr.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { qrToggleSchema } from '../validators/qr.validator';

const router = Router();

router.use(authenticate);

router.get('/', (req, res, next) => qrController.getQR(req, res, next));
router.get('/download', (req, res, next) => qrController.downloadQR(req, res, next));
router.post('/regenerate', (req, res, next) => qrController.regenerateQR(req, res, next));
router.patch('/toggle', validate(qrToggleSchema), (req, res, next) => qrController.toggleQR(req, res, next));

export default router;
