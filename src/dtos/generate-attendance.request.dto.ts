// src/dtos/generate-attendance.request.dto.ts
export interface GenerateAttendanceRequestDto {
  employeeName: string;
  year: number;
  month: number; // 1-12
}