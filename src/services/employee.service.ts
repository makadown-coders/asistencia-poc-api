// src/services/employee.service.ts
import { Employee } from '../models/employee.model';

export class EmployeeService {
  private readonly mockEmployees: Employee[] = [
    {
      id: '1',
      fullName: 'PEPE PECAS',
      position: 'ANALISTA ADMINISTRATIVO',
      workSchedule: 'LUNES A VIERNES',
      workingHours: '08:00 - 17:00 HRS',
      department: 'COORDINACIÓN ESTATAL DE IMSS BIENESTAR BAJA CALIFORNIA'
    }
  ];

  async findByName(name: string): Promise<Employee | null> {
    const normalizedInput = name.trim().toUpperCase();

    const employee = this.mockEmployees.find(
      e => e.fullName.toUpperCase() === normalizedInput
    );

    return employee ?? null;
  }
}