import { defaultReportBrandingConfig } from '../config/report-branding.config';
import { AttendanceReport } from '../models/attendance-report.model';
import { AttendanceReportRow } from '../models/attendance-report-row.model';

interface PdfObject {
  id: number;
  content: string | Buffer;
}

interface TableColumn {
  key: 'day' | 'entry' | 'entrySignature' | 'exit' | 'exitSignature' | 'notes';
  title: string;
  width: number;
}

export class PdfService {
  private readonly pageWidth = 612;
  private readonly pageHeight = 792;
  private readonly pageMarginX = 54;
  private readonly tableLeft = 86;
  private readonly tableTop = 632;
  private readonly rowHeight = 15;
  private readonly headerHeight = 24;
  private readonly sectionBreakAfterRow = 15;
  private readonly tableColumns: TableColumn[] = [
    { key: 'day', title: 'DIA', width: 34 },
    { key: 'entry', title: 'HORA DE\nENTRADA', width: 49 },
    { key: 'entrySignature', title: 'FIRMA', width: 104 },
    { key: 'exit', title: 'HORA DE\nSALIDA', width: 70 },
    { key: 'exitSignature', title: 'FIRMA', width: 86 },
    { key: 'notes', title: 'OBSERVACIONES', width: 97 }
  ];

  generateAttendanceReportPdf(report: AttendanceReport): Buffer {
    const objects: PdfObject[] = [];
    let nextObjectId = 1;
    const fontRegularId = nextObjectId++;
    const fontBoldId = nextObjectId++;
    const contentObjectId = nextObjectId++;
    const pageObjectId = nextObjectId++;
    const pagesObjectId = nextObjectId++;
    const catalogObjectId = nextObjectId++;

    const content = this.buildPageContent(report);

    objects.push({
      id: fontRegularId,
      content: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
    });

    objects.push({
      id: fontBoldId,
      content: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'
    });

    objects.push({
      id: contentObjectId,
      content: `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`
    });

    objects.push({
      id: pageObjectId,
      content: `<< /Type /Page /Parent ${pagesObjectId} 0 R /MediaBox [0 0 ${this.pageWidth} ${this.pageHeight}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentObjectId} 0 R >>`
    });

    objects.push({
      id: pagesObjectId,
      content: `<< /Type /Pages /Count 1 /Kids [${pageObjectId} 0 R] >>`
    });

    objects.push({
      id: catalogObjectId,
      content: `<< /Type /Catalog /Pages ${pagesObjectId} 0 R >>`
    });

    return this.buildPdf(objects, catalogObjectId);
  }

  private buildPageContent(report: AttendanceReport): string {
    const commands: string[] = [];

    commands.push('1 w');
    commands.push('0 G');
    commands.push('0 g');

    commands.push(...this.drawInstitutionalHeader());
    commands.push(...this.drawEmployeeHeader(report));
    commands.push(...this.drawAttendanceTable(report.rows));
    commands.push(...this.drawInstitutionalFooter());

    return commands.join('\n');
  }

  private drawInstitutionalHeader(): string[] {
    const commands: string[] = [];
    let organizationY = 780;

    commands.push(this.drawText(this.pageMarginX, 781, 'Gobierno de Mexico', 12, 'F2'));
    commands.push(this.drawLine(164, 752, 164, 786));
    commands.push(this.drawText(176, 781, 'IMSS BIENESTAR', 12, 'F2'));
    commands.push(this.drawText(176, 768, 'SERVICIOS PUBLICOS DE SALUD', 8, 'F1'));

    for (const line of defaultReportBrandingConfig.organizationLines) {
      commands.push(this.drawText(352, organizationY, line, 7, 'F1'));
      organizationY -= 12;
    }

    return commands;
  }

  private drawEmployeeHeader(report: AttendanceReport): string[] {
    const commands: string[] = [];

    commands.push(this.drawLabelValue(62, 708, 'Nombre:', report.employee.fullName, 120, 9));
    commands.push(this.drawLabelValue(320, 708, 'Mes:', report.monthLabel, 355, 9));
    commands.push(this.drawLabelValue(470, 708, 'Ano:', String(report.year), 505, 9));

    commands.push(
      ...this.drawWrappedLabelValue(62, 684, 'Puesto:', report.employee.position, 120, 9, 190, 11)
    );
    commands.push(
      this.drawLabelValue(320, 684, 'Jornada:', report.employee.workSchedule, 388, 9)
    );

    commands.push(
      this.drawLabelValue(320, 666, 'Horario:', report.employee.workingHours, 388, 9)
    );

    commands.push(
      ...this.drawWrappedLabelValue(
        62,
        648,
        'Adscripcion:',
        report.employee.department,
        120,
        9,
        388,
        11
      )
    );

    return commands;
  }

  private drawAttendanceTable(rows: AttendanceReportRow[]): string[] {
    const commands: string[] = [];
    let currentY = this.tableTop;
    let rowIndex = 0;

    while (rowIndex < rows.length) {
      commands.push(...this.drawTableHeaderSection(currentY));
      currentY -= this.headerHeight;

      const rowsInSection =
        rowIndex === 0
          ? Math.min(this.sectionBreakAfterRow, rows.length - rowIndex)
          : rows.length - rowIndex;

      for (let sectionRow = 0; sectionRow < rowsInSection; sectionRow++) {
        const row = rows[rowIndex];
        commands.push(...this.drawAttendanceRow(row, currentY));
        currentY -= this.rowHeight;
        rowIndex++;
      }
    }

    return commands;
  }

  private drawTableHeaderSection(topY: number): string[] {
    const commands: string[] = [];
    const tableWidth = this.tableColumns.reduce((sum, column) => sum + column.width, 0);
    const bottomY = topY - this.headerHeight;

    commands.push(this.fillRect(this.tableLeft, bottomY, tableWidth, this.headerHeight, 0.83));
    commands.push(this.strokeRect(this.tableLeft, bottomY, tableWidth, this.headerHeight));

    let x = this.tableLeft;
    for (const column of this.tableColumns) {
      commands.push(this.drawLine(x, topY, x, bottomY));
      commands.push(
        ...this.drawCenteredMultilineText(
          x,
          bottomY,
          column.width,
          this.headerHeight,
          column.title,
          9,
          'F2'
        )
      );
      x += column.width;
    }

    commands.push(
      this.drawLine(this.tableLeft + tableWidth, topY, this.tableLeft + tableWidth, bottomY)
    );

    return commands;
  }

  private drawAttendanceRow(row: AttendanceReportRow, topY: number): string[] {
    const commands: string[] = [];
    const tableWidth = this.tableColumns.reduce((sum, column) => sum + column.width, 0);
    const bottomY = topY - this.rowHeight;

    if (row.isWeekend || row.isHoliday) {
      commands.push(this.fillRect(this.tableLeft, bottomY, tableWidth, this.rowHeight, 0.72));
    }

    commands.push(this.strokeRect(this.tableLeft, bottomY, tableWidth, this.rowHeight));

    let x = this.tableLeft;
    for (const column of this.tableColumns) {
      commands.push(this.drawLine(x, topY, x, bottomY));

      if (column.key === 'day') {
        commands.push(
          ...this.drawCenteredMultilineText(
            x,
            bottomY,
            column.width,
            this.rowHeight,
            String(row.day),
            9,
            'F2'
          )
        );
      }

      x += column.width;
    }

    commands.push(
      this.drawLine(this.tableLeft + tableWidth, topY, this.tableLeft + tableWidth, bottomY)
    );

    return commands;
  }

  private drawInstitutionalFooter(): string[] {
    return [
      this.drawText(48, 52, '2026', 20, 'F2'),
      this.drawText(48, 38, 'ano de Margarita Maza', 8, 'F1'),
      this.drawColoredLine(150, 47, 520, 47, 0.62, 0.11, 0.23),
      this.drawColoredText(
        316,
        31,
        defaultReportBrandingConfig.footerOfficerName,
        8,
        'F1',
        0.62,
        0.11,
        0.23
      )
    ];
  }

  private drawLabelValue(
    labelX: number,
    baselineY: number,
    label: string,
    value: string,
    valueX: number,
    fontSize: number
  ): string {
    return [
      this.drawText(labelX, baselineY, label, fontSize, 'F2'),
      this.drawText(valueX, baselineY, value, fontSize, 'F2')
    ].join('\n');
  }

  private drawWrappedLabelValue(
    labelX: number,
    baselineY: number,
    label: string,
    value: string,
    valueX: number,
    fontSize: number,
    maxWidth: number,
    lineHeight: number
  ): string[] {
    const commands = [this.drawText(labelX, baselineY, label, fontSize, 'F2')];
    commands.push(...this.drawLeftWrappedText(valueX, baselineY, value, maxWidth, fontSize, 'F2', lineHeight));
    return commands;
  }

  private drawCenteredMultilineText(
    x: number,
    y: number,
    width: number,
    height: number,
    text: string,
    fontSize: number,
    fontAlias: 'F1' | 'F2'
  ): string[] {
    const lines = text.split('\n');
    const lineHeight = fontSize + 2;
    const blockHeight = lines.length * lineHeight;
    let baselineY = y + (height + blockHeight) / 2 - lineHeight;

    return lines.map(line => {
      const textWidth = this.estimateTextWidth(line, fontSize);
      const textX = x + (width - textWidth) / 2;
      const command = this.drawText(textX, baselineY, line, fontSize, fontAlias);
      baselineY -= lineHeight;
      return command;
    });
  }

  private drawLeftWrappedText(
    x: number,
    baselineY: number,
    text: string,
    maxWidth: number,
    fontSize: number,
    fontAlias: 'F1' | 'F2',
    lineHeight: number
  ): string[] {
    const lines = this.wrapText(text, maxWidth, fontSize);
    let currentY = baselineY;

    return lines.map(line => {
      const command = this.drawText(x, currentY, line, fontSize, fontAlias);
      currentY -= lineHeight;
      return command;
    });
  }

  private wrapText(text: string, maxWidth: number, fontSize: number): string[] {
    const normalizedText = text.trim();

    if (!normalizedText) {
      return [];
    }

    const words = normalizedText.split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;

      if (this.estimateTextWidth(candidate, fontSize) <= maxWidth) {
        currentLine = candidate;
        continue;
      }

      if (currentLine) {
        lines.push(currentLine);
      }

      currentLine = word;
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines;
  }

  private estimateTextWidth(text: string, fontSize: number): number {
    return text.length * fontSize * 0.52;
  }

  private drawText(
    x: number,
    y: number,
    text: string,
    fontSize: number,
    fontAlias: 'F1' | 'F2'
  ): string {
    return `BT /${fontAlias} ${fontSize} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${this.escapePdfText(text)}) Tj ET`;
  }

  private drawLine(x1: number, y1: number, x2: number, y2: number): string {
    return `${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`;
  }

  private drawColoredLine(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    red: number,
    green: number,
    blue: number
  ): string {
    return `q ${red.toFixed(2)} ${green.toFixed(2)} ${blue.toFixed(2)} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S Q`;
  }

  private drawColoredText(
    x: number,
    y: number,
    text: string,
    fontSize: number,
    fontAlias: 'F1' | 'F2',
    red: number,
    green: number,
    blue: number
  ): string {
    return `q ${red.toFixed(2)} ${green.toFixed(2)} ${blue.toFixed(2)} rg BT /${fontAlias} ${fontSize} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${this.escapePdfText(text)}) Tj ET Q`;
  }

  private strokeRect(x: number, y: number, width: number, height: number): string {
    return `${x.toFixed(2)} ${y.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re S`;
  }

  private fillRect(x: number, y: number, width: number, height: number, gray: number): string {
    return `q ${gray.toFixed(2)} g ${x.toFixed(2)} ${y.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re f Q`;
  }

  private buildPdf(objects: PdfObject[], catalogObjectId: number): Buffer {
    const sortedObjects = objects.sort((a, b) => a.id - b.id);
    const header = '%PDF-1.4\n';
    const parts: Buffer[] = [Buffer.from(header, 'latin1')];
    const offsets: number[] = [0];
    let currentOffset = Buffer.byteLength(header, 'latin1');

    for (const object of sortedObjects) {
      offsets[object.id] = currentOffset;
      const body =
        typeof object.content === 'string'
          ? object.content
          : object.content.toString('latin1');
      const serialized = `${object.id} 0 obj\n${body}\nendobj\n`;
      const buffer = Buffer.from(serialized, 'latin1');
      parts.push(buffer);
      currentOffset += buffer.length;
    }

    const xrefOffset = currentOffset;
    const xrefLines = ['xref', `0 ${sortedObjects.length + 1}`, '0000000000 65535 f '];

    for (let id = 1; id <= sortedObjects.length; id++) {
      const offset = offsets[id] ?? 0;
      xrefLines.push(`${offset.toString().padStart(10, '0')} 00000 n `);
    }

    const xref = `${xrefLines.join('\n')}\n`;
    const trailer = `trailer\n<< /Size ${sortedObjects.length + 1} /Root ${catalogObjectId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

    parts.push(Buffer.from(xref, 'latin1'));
    parts.push(Buffer.from(trailer, 'latin1'));

    return Buffer.concat(parts);
  }

  private escapePdfText(text: string): string {
    return text
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)')
      .replace(/\r?\n/g, ' ')
      .replace(/[^\x20-\xFF]/g, ' ');
  }
}
