// src/controllers/attendance.controller.ts
import { Request, Response, NextFunction } from 'express';
import { AttendanceService } from '../services/attendance.service';
import { GenerateAttendanceRequestDto } from '../dtos/generate-attendance.request.dto';

export class AttendanceController {
  private readonly attendanceService = new AttendanceService();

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
}