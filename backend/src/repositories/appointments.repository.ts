import { query } from '../database/pool.js';
import { Appointment, AppointmentStatus } from '../types/index.js';

interface AppointmentRow {
  id: string;
  animal_id: string;
  tutor_id: string;
  vet_id: string;
  date: string;
  time: string;
  duration_minutes: number;
  type: Appointment['type'];
  status: AppointmentStatus;
  reason: string;
  cancellation_reason: string | null;
  cost: string | number;
  payment_id: string | null;
  notes: string | null;
  created_at: Date;
}

function mapAppointment(row: AppointmentRow): Appointment {
  return {
    id: row.id,
    animalId: row.animal_id,
    tutorId: row.tutor_id,
    vetId: row.vet_id,
    date: row.date,
    time: row.time,
    durationMinutes: row.duration_minutes,
    type: row.type,
    status: row.status,
    reason: row.reason,
    cancellationReason: row.cancellation_reason ?? undefined,
    cost: Number(row.cost),
    paymentId: row.payment_id ?? undefined,
    notes: row.notes ?? undefined,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export const appointmentsRepository = {
  async findAll(filters?: { date?: string; vetId?: string; status?: AppointmentStatus }): Promise<Appointment[]> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filters?.date) {
      params.push(filters.date);
      conditions.push(`date = $${params.length}`);
    }
    if (filters?.vetId) {
      params.push(filters.vetId);
      conditions.push(`vet_id = $${params.length}`);
    }
    if (filters?.status) {
      params.push(filters.status);
      conditions.push(`status = $${params.length}`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const res = await query<AppointmentRow>(
      `SELECT * FROM appointments ${where} ORDER BY date DESC, time ASC`,
      params
    );
    return res.rows.map(mapAppointment);
  },

  async findById(id: string): Promise<Appointment | null> {
    const res = await query<AppointmentRow>('SELECT * FROM appointments WHERE id = $1', [id]);
    return res.rows[0] ? mapAppointment(res.rows[0]) : null;
  },

  async hasConflict(vetId: string, date: string, time: string, excludeId?: string): Promise<boolean> {
    const params: unknown[] = [vetId, date, time];
    let sql = `SELECT 1 FROM appointments
               WHERE vet_id = $1 AND date = $2 AND time = $3 AND status != 'Cancelada'`;
    if (excludeId) {
      params.push(excludeId);
      sql += ` AND id != $4`;
    }
    const res = await query(sql, params);
    return (res.rowCount ?? 0) > 0;
  },

  async create(apt: Appointment): Promise<Appointment> {
    const res = await query<AppointmentRow>(
      `INSERT INTO appointments (
        id, animal_id, tutor_id, vet_id, date, time, duration_minutes,
        type, status, reason, cancellation_reason, cost, payment_id, notes
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
      RETURNING *`,
      [
        apt.id,
        apt.animalId,
        apt.tutorId,
        apt.vetId,
        apt.date,
        apt.time,
        apt.durationMinutes,
        apt.type,
        apt.status,
        apt.reason,
        apt.cancellationReason || null,
        apt.cost,
        apt.paymentId || null,
        apt.notes || null,
      ]
    );
    return mapAppointment(res.rows[0]);
  },

  async update(id: string, data: Partial<Appointment>): Promise<Appointment | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const res = await query<AppointmentRow>(
      `UPDATE appointments
       SET animal_id = $2, tutor_id = $3, vet_id = $4, date = $5, time = $6,
           duration_minutes = $7, type = $8, status = $9, reason = $10,
           cancellation_reason = $11, cost = $12, payment_id = $13, notes = $14
       WHERE id = $1
       RETURNING *`,
      [
        id,
        data.animalId ?? existing.animalId,
        data.tutorId ?? existing.tutorId,
        data.vetId ?? existing.vetId,
        data.date ?? existing.date,
        data.time ?? existing.time,
        data.durationMinutes ?? existing.durationMinutes,
        data.type ?? existing.type,
        data.status ?? existing.status,
        data.reason ?? existing.reason,
        data.cancellationReason !== undefined ? data.cancellationReason : existing.cancellationReason || null,
        data.cost ?? existing.cost,
        data.paymentId !== undefined ? data.paymentId : existing.paymentId || null,
        data.notes !== undefined ? data.notes : existing.notes || null,
      ]
    );
    return mapAppointment(res.rows[0]);
  },

  async delete(id: string): Promise<boolean> {
    const res = await query('DELETE FROM appointments WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  },
};

