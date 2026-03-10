import { AttendanceDay } from '../models/attendance-day.model';
import { AttendanceReport } from '../models/attendance-report.model';
import { AttendanceReportRow } from '../models/attendance-report-row.model';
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

  /**
   * Genera un reporte de asistencia para un empleado en un mes y a o determinados.
   * @param {GenerateAttendanceInput} input - Informaci n de entrada para generar el reporte.
   * @returns {Promise<GenerateAttendanceReportResponseDto>} - Promesa que resuelve un objeto con el reporte y su representaci n en HTML.
   * @throws {Error} - Si el empleado no se encuentra.
   */
  async generateAttendanceReport(input: GenerateAttendanceInput) {
    const employee = await this.employeeService.findByName(input.employeeName);

    if (!employee) {
      throw new Error('Empleado no encontrado');
    }

    const holidays = await this.holidayService.getPublicHolidays(input.year);
    const rows = this.buildReportRows(input.year, input.month, holidays);

    const report: AttendanceReport = {
      documentTitle: `LISTA DE ASISTENCIA ${this.getMonthLabel(input.month)} ${input.year}`,
      employee,
      year: input.year,
      month: input.month,
      monthLabel: this.getMonthLabel(input.month),
      generatedAt: new Date().toISOString(),
      headerTitle: 'LISTA DE ASISTENCIA',
      headerSubtitle: 'COORDINACION ESTATAL IMSS BIENESTAR BAJA CALIFORNIA',
      rows
    };

    return {
      report,
      html: this.buildReportHtml(report)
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

  private buildReportRows(
    year: number,
    month: number,
    holidays: Array<{ date: string; localName: string }>
  ): AttendanceReportRow[] {
    return this.buildMonthDays(year, month, holidays).map(day => ({
      day: day.day,
      date: day.date,
      dayLabel: this.getWeekdayLabel(day.date),
      isWeekend: day.isWeekend,
      isHoliday: day.isHoliday,
      holidayName: day.holidayName,
      notes: day.holidayName ?? ''
    }));
  }

  private buildReportHtml(report: AttendanceReport): string {
    const rowsHtml = report.rows
      .map(row => {
        const rowClass = row.isHoliday || row.isWeekend ? 'shaded' : '';
        const notes = row.notes ? this.escapeHtml(row.notes) : '&nbsp;';

        return `
          <tr class="${rowClass}">
            <td>${row.day}</td>
            <td>${this.escapeHtml(row.dayLabel)}</td>
            <td>${row.date}</td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td>${notes}</td>
          </tr>
        `;
      })
      .join('');

    return `
      <!DOCTYPE html>
      <html lang="es">
        <head>
          <meta charset="UTF-8" />
          <title>${this.escapeHtml(report.documentTitle)}</title>
          <style>
            :root {
              --border: #2d3748;
              --shade: #e2e8f0;
              --text: #1a202c;
              --muted: #4a5568;
            }

            * {
              box-sizing: border-box;
            }

            body {
              margin: 0;
              padding: 24px;
              font-family: Arial, sans-serif;
              color: var(--text);
              font-size: 12px;
              background: #f5f5f5;
            }

            .report {
              width: 100%;
              max-width: 980px;
              margin: 0 auto;
              background: #ffffff;
              border: 1px solid #d6d6d6;
              padding: 24px;
            }

            h1,
            p {
              margin: 0;
            }

            .preview-banner {
              margin-bottom: 18px;
              padding: 10px 12px;
              border: 1px solid #d9d9d9;
              background: #fafafa;
              color: var(--muted);
              font-size: 11px;
            }

            .title-block {
              margin-bottom: 14px;
              text-align: center;
            }

            .title-block h1 {
              font-size: 18px;
              margin-bottom: 4px;
            }

            .title-block p {
              color: var(--muted);
            }

            .meta {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 16px;
            }

            .meta td {
              border: 1px solid var(--border);
              padding: 8px;
              vertical-align: top;
            }

            .meta strong {
              display: block;
              margin-bottom: 4px;
            }

            .attendance {
              width: 100%;
              border-collapse: collapse;
              table-layout: fixed;
            }

            .attendance th,
            .attendance td {
              border: 1px solid var(--border);
              padding: 6px 4px;
              text-align: center;
              height: 28px;
            }

            .attendance th {
              background: #d9d9d9;
              font-size: 11px;
            }

            .attendance td:last-child,
            .attendance th:last-child {
              text-align: left;
              width: 22%;
            }

            .shaded td {
              background: var(--shade);
            }

            .preview-note {
              margin-top: 16px;
              color: var(--muted);
              font-size: 11px;
              text-align: center;
            }
          </style>
        </head>
        <body>
          <main class="report">
            <section class="preview-banner">
              Vista previa estructural del reporte. El diseno institucional final se conserva en la generacion PDF manual.
            </section>

            <section class="title-block">
              <h1>${this.escapeHtml(report.headerTitle)}</h1>
              <p>${this.escapeHtml(report.headerSubtitle)}</p>
              <p>${this.escapeHtml(report.monthLabel)} ${report.year}</p>
            </section>

            <table class="meta">
              <tr>
                <td>
                  <strong>Nombre</strong>
                  ${this.escapeHtml(report.employee.fullName)}
                </td>
                <td>
                  <strong>Puesto</strong>
                  ${this.escapeHtml(report.employee.position)}
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Jornada</strong>
                  ${this.escapeHtml(report.employee.workSchedule)}
                </td>
                <td>
                  <strong>Horario</strong>
                  ${this.escapeHtml(report.employee.workingHours)}
                </td>
              </tr>
              <tr>
                <td colspan="2">
                  <strong>Adscripcion</strong>
                  ${this.escapeHtml(report.employee.department)}
                </td>
              </tr>
            </table>

            <table class="attendance">
              <thead>
                <tr>
                  <th>Dia</th>
                  <th>Semana</th>
                  <th>Fecha</th>
                  <th>Hora entrada</th>
                  <th>Firma</th>
                  <th>Hora salida</th>
                  <th>Firma</th>
                  <th>Observaciones</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>

            <section class="preview-note">
              Usa <strong>/api/attendance/report/pdf</strong> para la salida PDF final con maquetacion dedicada.
            </section>
          </main>
        </body>
      </html>
    `;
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

    return months[month - 1] ?? 'MES INVALIDO';
  }

  private getWeekdayLabel(isoDate: string): string {
    const [year, month, day] = isoDate.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    const labels = [
      'DOMINGO',
      'LUNES',
      'MARTES',
      'MIERCOLES',
      'JUEVES',
      'VIERNES',
      'SABADO'
    ];

    return labels[date.getDay()];
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
