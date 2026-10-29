import { Router } from 'express';
import { aiController } from '../controllers/ai.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { uploadSingle } from '../middleware/upload';
import { aiChatSchema, aiConsentSchema } from '../validators/ai.validator';

const router = Router();

router.use(authenticate);

router.post('/summarize', uploadSingle, (req, res, next) => aiController.summarizeReport(req, res, next));
router.post('/autofill', uploadSingle, (req, res, next) => aiController.autoFill(req, res, next));
router.post('/drug-check', (req, res, next) => aiController.checkDrugConflict(req, res, next));
router.post('/translate', (req, res, next) => aiController.translateCard(req, res, next));
router.post('/chat', validate(aiChatSchema), (req, res, next) => aiController.chat(req, res, next));
router.patch('/consent', validate(aiConsentSchema), (req, res, next) => aiController.updateConsent(req, res, next));

export default router;
