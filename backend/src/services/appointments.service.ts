import { dataRepository } from '../repositories/data.repository.js';
import { Appointment, AppointmentStatus } from '../types/index.js';

export class AppointmentsService {
  getAll(filters?: { date?: string; vetId?: string; status?: AppointmentStatus }): Appointment[] {
    let appointments = dataRepository.getAppointments();
    if (filters?.date) {
      appointments = appointments.filter(a => a.date === filters.date);
    }
    if (filters?.vetId) {
      appointments = appointments.filter(a => a.vetId === filters.vetId);
    }
    if (filters?.status) {
      appointments = appointments.filter(a => a.status === filters.status);
    }
    return appointments.sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  }

  getById(id: string): Appointment | undefined {
    return dataRepository.getAppointmentById(id);
  }

  create(data: Omit<Appointment, 'id' | 'createdAt'>): Appointment {
    if (!data.date || !data.time || !data.animalId || !data.vetId) {
      throw new Error('Data, horário, paciente e veterinário são obrigatórios.');
    }
    const newAppointment: Appointment = {
      ...data,
      id: `apt-${Date.now()}`,
      status: data.status || 'Agendada',
      cost: data.cost ?? 150.0,
      createdAt: new Date().toISOString()
    };
    return dataRepository.saveAppointment(newAppointment);
  }

  update(id: string, data: Partial<Appointment>): Appointment {
    const existing = dataRepository.getAppointmentById(id);
    if (!existing) {
      throw new Error(`Consulta com ID ${id} não encontrada.`);
    }
    const updated: Appointment = {
      ...existing,
      ...data,
      id
    };
    return dataRepository.saveAppointment(updated);
  }

  // REQ 08: Cancelamento com Justificativa Obrigatória
  cancel(id: string, reason: string): Appointment {
    if (!reason || reason.trim().length < 5) {
      throw new Error('A justificativa do cancelamento é obrigatória e deve ter no mínimo 5 caracteres (REQ 08).');
    }
    const appointment = dataRepository.getAppointmentById(id);
    if (!appointment) {
      throw new Error(`Consulta com ID ${id} não encontrada.`);
    }
    appointment.status = 'Cancelada';
    appointment.cancellationReason = reason.trim();
    return dataRepository.saveAppointment(appointment);
  }

  delete(id: string): boolean {
    return dataRepository.deleteAppointment(id);
  }
}

export const appointmentsService = new AppointmentsService();

