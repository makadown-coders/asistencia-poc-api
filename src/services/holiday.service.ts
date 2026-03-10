// src/services/holiday.service.ts
export class HolidayService {
  async getPublicHolidays(year: number): Promise<Array<{ date: string; localName: string }>> {
    const response = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/MX`);

    if (!response.ok) {
      throw new Error('No fue posible consultar los días festivos');
    }

    const data = await response.json();

    return data.map((item: any) => ({
      date: item.date,
      localName: item.localName
    }));
  }
}