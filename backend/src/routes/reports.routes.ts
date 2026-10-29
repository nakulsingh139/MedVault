import { Router } from 'express';
import { reportsController } from '../controllers/reports.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { uploadSingle } from '../middleware/upload';
import { updateReportSchema } from '../validators/reports.validator';

const router = Router();

router.use(authenticate);

router.post('/', uploadSingle, (req, res, next) => reportsController.uploadReport(req, res, next));
router.get('/', (req, res, next) => reportsController.getReports(req, res, next));
router.get('/:id', (req, res, next) => reportsController.getReport(req, res, next));
router.get('/:id/download', (req, res, next) => reportsController.downloadReport(req, res, next));
router.put('/:id', validate(updateReportSchema), (req, res, next) => reportsController.updateReport(req, res, next));
router.delete('/:id', (req, res, next) => reportsController.deleteReport(req, res, next));

export default router;
