import { NextFunction, Request, Response } from 'express';
import { GenerateAttendanceReportResponseDto } from '../dtos/generate-attendance-report.response.dto';
import { GenerateAttendanceRequestDto } from '../dtos/generate-attendance.request.dto';
import { AttendanceService } from '../services/attendance.service';
import { PdfService } from '../services/pdf.service';

export class AttendanceController {
  private readonly attendanceService = new AttendanceService();
  private readonly pdfService = new PdfService();

  generateAttendance = async (
    req: Request<unknown, unknown, GenerateAttendanceRequestDto>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { employeeName, year, month } = req.body;

      if (!employeeName || !year || !month) {
        res.status(400).json({
          message: 'employeeName, year y month son obligatorios'
        });
        return;
      }

      const result = await this.attendanceService.generateAttendancePreview({
        employeeName,
        year,
        month
      });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  generateAttendanceReport = async (
    req: Request<unknown, GenerateAttendanceReportResponseDto, GenerateAttendanceRequestDto>,
    res: Response<GenerateAttendanceReportResponseDto>,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { employeeName, year, month } = req.body;

      if (!employeeName || !year || !month) {
        res.status(400).json({
          message: 'employeeName, year y month son obligatorios'
        } as never);
        return;
      }

      const result = await this.attendanceService.generateAttendanceReport({
        employeeName,
        year,
        month
      });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  generateAttendanceReportPdf = async (
    req: Request<unknown, unknown, GenerateAttendanceRequestDto>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { employeeName, year, month } = req.body;

      if (!employeeName || !year || !month) {
        res.status(400).json({
          message: 'employeeName, year y month son obligatorios'
        });
        return;
      }

      const result = await this.attendanceService.generateAttendanceReport({
        employeeName,
        year,
        month
      });

      const pdfBuffer = this.pdfService.generateAttendanceReportPdf(result.report);
      const safeEmployeeName = employeeName.trim().replace(/\s+/g, '-').toUpperCase();
      const filename = `lista-asistencia-${safeEmployeeName}-${year}-${String(month).padStart(2, '0')}.pdf`;

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.status(200).send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  };
}
