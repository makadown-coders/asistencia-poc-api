// src/models/attendance-day.model.ts
export interface AttendanceDay {
  day: number;
  date: string; // YYYY-MM-DD
  isWeekend: boolean;
  isHoliday: boolean;
  holidayName?: string;
}