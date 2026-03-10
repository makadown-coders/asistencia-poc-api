export interface AttendanceReportRow {
  day: number;
  date: string;
  dayLabel: string;
  isWeekend: boolean;
  isHoliday: boolean;
  holidayName?: string;
  notes?: string;
}
