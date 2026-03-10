import { AttendanceReport } from '../models/attendance-report.model';

export interface GenerateAttendanceReportResponseDto {
  report: AttendanceReport;
  html: string;
}
