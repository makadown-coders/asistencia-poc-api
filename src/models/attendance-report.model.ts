import { Employee } from './employee.model';
import { AttendanceReportRow } from './attendance-report-row.model';

export interface AttendanceReport {
  documentTitle: string;
  employee: Employee;
  year: number;
  month: number;
  monthLabel: string;
  generatedAt: string;
  headerTitle: string;
  headerSubtitle: string;
  rows: AttendanceReportRow[];
}
