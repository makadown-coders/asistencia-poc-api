// src/services/attendance.service.ts
import { AttendanceDay } from '../models/attendance-day.model';
import { EmployeeService } from './employee.service';
import { HolidayService } from './holiday.service';

interface GenerateAttendanceInput {
  employeeName: string;
  year: number;
  month: number;
}

export class AttendanceService {
  private readonly employeeService = new EmployeeService();
  private readonly holidayService = new HolidayService();

  async generateAttendancePreview(input: GenerateAttendanceInput) {
    const employee = await this.employeeService.findByName(input.employeeName);

    if (!employee) {
      throw new Error('Empleado no encontrado');
    }

    const holidays = await this.holidayService.getPublicHolidays(input.year);
    const days = this.buildMonthDays(input.year, input.month, holidays);

    return {
      employee,
      year: input.year,
      month: input.month,
      monthLabel: this.getMonthLabel(input.month),
      days
    };
  }

  private buildMonthDays(
    year: number,
    month: number,
    holidays: Array<{ date: string; localName: string }>
  ): AttendanceDay[] {
    const result: AttendanceDay[] = [];
    const totalDays = new Date(year, month, 0).getDate();

    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(year, month - 1, day);
      const isoDate = this.toIsoDate(date);
      const dayOfWeek = date.getDay();

      const matchedHoliday = holidays.find(h => h.date === isoDate);
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

      result.push({
        day,
        date: isoDate,
        isWeekend,
        isHoliday: !!matchedHoliday,
        holidayName: matchedHoliday?.localName
      });
    }

    return result;
  }

  private toIsoDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private getMonthLabel(month: number): string {
    const months = [
      'ENERO',
      'FEBRERO',
      'MARZO',
      'ABRIL',
      'MAYO',
      'JUNIO',
      'JULIO',
      'AGOSTO',
      'SEPTIEMBRE',
      'OCTUBRE',
      'NOVIEMBRE',
      'DICIEMBRE'
    ];

    return months[month - 1] ?? 'MES INVÁLIDO';
  }
}
