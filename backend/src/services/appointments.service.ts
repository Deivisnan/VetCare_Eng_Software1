import crypto from 'crypto';
import { z } from 'zod';
import { AppError } from '../errors/AppError.js';
import { appointmentsRepository } from '../repositories/appointments.repository.js';
import { Appointment, AppointmentStatus } from '../types/index.js';

const appointmentSchema = z.object({
  animalId: z.string().trim().min(1, 'Selecione o paciente.'),
  tutorId: z.string().trim().min(1, 'Selecione o tutor.'),
  vetId: z.string().trim().min(1, 'Selecione o médico veterinário.'),
  date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Informe a data no formato YYYY-MM-DD.'),
  time: z.string().trim().regex(/^\d{2}:\d{2}$/, 'Informe o horário no formato HH:mm.'),
  durationMinutes: z.coerce.number().int().min(10).max(480).default(30),
  type: z.enum(['Rotina', 'Emergência', 'Retorno', 'Especialista', 'Cirurgia', 'Vacinação']).default('Rotina'),
  status: z.enum(['Agendada', 'Em Atendimento', 'Concluída', 'Cancelada']).default('Agendada'),
  reason: z.string().trim().default('Consulta clínica'),
  cost: z.coerce.number().min(0).default(180),
  notes: z.string().trim().optional(),
});

const cancelSchema = z.object({
  reason: z.string().trim().min(5, 'A justificativa do cancelamento é obrigatória (mínimo de 5 caracteres).'),
});

export class AppointmentsService {
  async getAll(filters?: { date?: string; vetId?: string; status?: AppointmentStatus }): Promise<Appointment[]> {
    return appointmentsRepository.findAll(filters);
  }

  async getById(id: string): Promise<Appointment> {
    const apt = await appointmentsRepository.findById(id);
    if (!apt) {
      throw new AppError('Agendamento não encontrado.', 404, 'NOT_FOUND');
    }
    return apt;
  }

  async create(payload: unknown): Promise<Appointment> {
    const data = appointmentSchema.parse(payload);

    // Prevent double-booking for the same veterinarian at the same date and time
    const conflict = await appointmentsRepository.hasConflict(data.vetId, data.date, data.time);
    if (conflict && data.type !== 'Emergência') {
      throw new AppError(
        'O médico veterinário selecionado já possui uma consulta agendada neste mesmo dia e horário.',
        409,
        'APPOINTMENT_CONFLICT'
      );
    }

    const newAppointment: Appointment = {
      id: `apt-${crypto.randomUUID().slice(0, 8)}`,
      ...data,
      createdAt: new Date().toISOString(),
    };
    return appointmentsRepository.create(newAppointment);
  }

  async update(id: string, payload: unknown): Promise<Appointment> {
    const data = appointmentSchema.partial().parse(payload);
    const updated = await appointmentsRepository.update(id, data);
    if (!updated) {
      throw new AppError('Agendamento não encontrado.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  async cancel(id: string, payload: unknown): Promise<Appointment> {
    const { reason } = cancelSchema.parse(payload);
    const existing = await appointmentsRepository.findById(id);
    if (!existing) {
      throw new AppError('Agendamento não encontrado.', 404, 'NOT_FOUND');
    }
    if (existing.status === 'Concluída') {
      throw new AppError('Não é possível cancelar uma consulta já concluída.', 400, 'ALREADY_COMPLETED');
    }

    const updated = await appointmentsRepository.update(id, {
      status: 'Cancelada',
      cancellationReason: reason,
    });
    if (!updated) {
      throw new AppError('Erro ao cancelar consulta.', 500, 'CANCEL_FAILED');
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    const deleted = await appointmentsRepository.delete(id);
    if (!deleted) {
      throw new AppError('Agendamento não encontrado.', 404, 'NOT_FOUND');
    }
  }
}

export const appointmentsService = new AppointmentsService();
