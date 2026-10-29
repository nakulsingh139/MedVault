import { Request, Response, NextFunction } from 'express';
import { aiService } from '../services/ai.service';
import { successResponse } from '../utils/apiResponse';
import { AppError } from '../middleware/errorHandler';
import { validateFileType } from '../utils/fileUtils';

export class AIController {
  async summarizeReport(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        throw new AppError('No file uploaded', 400);
      }

      const check = validateFileType(req.file.mimetype, req.file.originalname, req.file.buffer);
      if (!check.valid) {
        throw new AppError(check.error!, 400);
      }

      let reportText = '';

      if (req.file.mimetype === 'application/pdf') {
        try {
          const pdfParse = require('pdf-parse');
          const pdfData = await pdfParse(req.file.buffer);
          reportText = pdfData.text;
        } catch {
          reportText = '[Could not extract text from PDF]';
        }
      } else if (req.file.mimetype.startsWith('image/')) {
        try {
          const Tesseract = require('tesseract.js');
          const result = await Tesseract.recognize(req.file.buffer, 'eng');
          reportText = result.data.text;
        } catch {
          reportText = '[Could not extract text from image]';
        }
      } else {
        reportText = req.file.buffer.toString('utf-8');
      }

      if (!reportText.trim()) {
        throw new AppError('Could not extract text from the uploaded file', 400);
      }

      const summary = await aiService.summarizeReport(req.user!.userId, reportText);
      successResponse(res, { summary }, 'Report summarized');
    } catch (error) {
      next(error);
    }
  }

  async autoFill(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        throw new AppError('No file uploaded', 400);
      }

      const check = validateFileType(req.file.mimetype, req.file.originalname, req.file.buffer);
      if (!check.valid) {
        throw new AppError(check.error!, 400);
      }

      let documentText = '';
      if (req.file.mimetype === 'application/pdf') {
        try {
          const pdfParse = require('pdf-parse');
          const pdfData = await pdfParse(req.file.buffer);
          documentText = pdfData.text;
        } catch {
          documentText = '';
        }
      } else if (req.file.mimetype.startsWith('image/')) {
        try {
          const Tesseract = require('tesseract.js');
          const result = await Tesseract.recognize(req.file.buffer, 'eng');
          documentText = result.data.text;
        } catch {
          documentText = '';
        }
      }

      if (!documentText.trim()) {
        throw new AppError('Could not extract text from the uploaded file', 400);
      }

      const suggestions = await aiService.autoFillProfile(req.user!.userId, documentText);
      successResponse(res, { suggestions, disclaimer: 'Review all suggestions carefully before saving. AI extraction may contain errors.' }, 'Auto-fill suggestions generated');
    } catch (error) {
      next(error);
    }
  }

  async checkDrugConflict(req: Request, res: Response, next: NextFunction) {
    try {
      const { medication, existing_medications, allergies } = req.body;
      const result = await aiService.checkDrugAllergyConflict(
        req.user!.userId,
        medication,
        existing_medications || [],
        allergies || []
      );
      successResponse(res, result, 'Drug conflict check complete');
    } catch (error) {
      next(error);
    }
  }

  async translateCard(req: Request, res: Response, next: NextFunction) {
    try {
      const { data, target_language } = req.body;
      const translated = await aiService.translateEmergencyCard(data, target_language || 'Hindi');
      successResponse(res, { translated }, 'Translation complete');
    } catch (error) {
      next(error);
    }
  }

  async chat(req: Request, res: Response, next: NextFunction) {
    try {
      const { message } = req.body;
      const result = await aiService.chatWithRecords(req.user!.userId, message);
      successResponse(res, result, 'AI response');
    } catch (error) {
      next(error);
    }
  }

  async updateConsent(req: Request, res: Response, next: NextFunction) {
    try {
      const { query: dbQuery } = await import('../config/database');
      await dbQuery(
        'UPDATE users SET ai_consent = $1, updated_at = NOW() WHERE id = $2',
        [req.body.ai_consent, req.user!.userId]
      );
      successResponse(res, { ai_consent: req.body.ai_consent }, 'AI consent updated');
    } catch (error) {
      next(error);
    }
  }
}

export const aiController = new AIController();
