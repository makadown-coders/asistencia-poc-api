import { holidaysMxMock } from '../data/holidays-mx.mock';

interface PublicHoliday {
  date: string;
  localName: string;
}

export class HolidayService {
  async getPublicHolidays(year: number): Promise<PublicHoliday[]> {
    try {
      const response = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/MX`);

      if (!response.ok) {
        throw new Error(`Holiday API responded with status ${response.status}`);
      }

      const data = (await response.json()) as Array<{ date: string; localName: string }>;

      return data.map(item => ({
        date: item.date,
        localName: item.localName
      }));
    } catch (error) {
      const fallbackHolidays = this.getFallbackHolidays(year);

      if (fallbackHolidays.length > 0) {
        console.warn(
          `Using local holiday fallback for year ${year} after remote lookup failed:`,
          error
        );
        return fallbackHolidays;
      }

      throw new Error('No fue posible consultar los dias festivos');
    }
  }

  private getFallbackHolidays(year: number): PublicHoliday[] {
      return holidaysMxMock.map(item => ({
        date: item.date,
        localName: item.localName
      }));
  }
}
