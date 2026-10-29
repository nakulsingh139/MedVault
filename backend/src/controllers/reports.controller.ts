import { Request, Response, NextFunction } from 'express';
import { reportsService } from '../services/reports.service';
import { successResponse, createdResponse } from '../utils/apiResponse';

export class ReportsController {
  async uploadReport(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        res.status(400).json({ success: false, message: 'No file uploaded' });
        return;
      }

      const metadata = {
        title: req.body.title,
        report_type: req.body.report_type || 'other',
        lab_name: req.body.lab_name || null,
        report_date: req.body.report_date || null,
      };

      const report = await reportsService.uploadReport(req.user!.userId, req.file, metadata);
      createdResponse(res, report, 'Report uploaded successfully');
    } catch (error) {
      next(error);
    }
  }

  async getReports(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = {
        type: req.query.type as string | undefined,
        search: req.query.search as string | undefined,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
      };

      const result = await reportsService.getReports(req.user!.userId, filters);
      successResponse(res, result.reports, 'Reports retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  async getReport(req: Request, res: Response, next: NextFunction) {
    try {
      const reportId = parseInt(req.params.id);
      const report = await reportsService.getReport(reportId, req.user!.userId);
      successResponse(res, report, 'Report retrieved');
    } catch (error) {
      next(error);
    }
  }

  async downloadReport(req: Request, res: Response, next: NextFunction) {
    try {
      const reportId = parseInt(req.params.id);
      const { buffer, fileType, fileName } = await reportsService.getReportFile(
        reportId,
        req.user!.userId
      );

      res.setHeader('Content-Type', fileType);
      res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);
      res.send(buffer);
    } catch (error) {
      next(error);
    }
  }

  async updateReport(req: Request, res: Response, next: NextFunction) {
    try {
      const reportId = parseInt(req.params.id);
      const report = await reportsService.updateReport(reportId, req.user!.userId, req.body);
      successResponse(res, report, 'Report updated');
    } catch (error) {
      next(error);
    }
  }

  async deleteReport(req: Request, res: Response, next: NextFunction) {
    try {
      const reportId = parseInt(req.params.id);
      await reportsService.deleteReport(reportId, req.user!.userId);
      successResponse(res, null, 'Report deleted');
    } catch (error) {
      next(error);
    }
  }
}

export const reportsController = new ReportsController();
