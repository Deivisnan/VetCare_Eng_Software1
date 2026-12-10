import { query } from '../database/pool.js';
import { ClinicConfig, NotificationLog, Payment } from '../types/index.js';

interface PaymentRow {
  id: string;
  receipt_number: string;
  appointment_id: string | null;
  tutor_id: string;
  animal_id: string | null;
  description: string;
  total_amount: string | number;
  discount_amount: string | number;
  final_amount: string | number;
  method: Payment['method'];
  status: Payment['status'];
  paid_at: Date | null;
  created_at: Date;
}

interface NotificationRow {
  id: string;
  tutor_id: string;
  animal_id: string | null;
  type: NotificationLog['type'];
  channel: NotificationLog['channel'];
  title: string;
  message: string;
  sent_at: Date;
  status: NotificationLog['status'];
}

interface ClinicConfigRow {
  clinic_name: string;
  cnpj: string;
  phone: string;
  email: string;
  address: string;
  technical_responsible_name: string;
  technical_responsible_crmv: string;
  technical_responsible_email: string;
}

function mapPayment(row: PaymentRow): Payment {
  return {
    id: row.id,
    receiptNumber: row.receipt_number,
    appointmentId: row.appointment_id ?? undefined,
    tutorId: row.tutor_id,
    animalId: row.animal_id ?? undefined,
    description: row.description,
    totalAmount: Number(row.total_amount),
    discountAmount: Number(row.discount_amount),
    finalAmount: Number(row.final_amount),
    method: row.method,
    status: row.status,
    paidAt: row.paid_at ? (row.paid_at instanceof Date ? row.paid_at.toISOString() : String(row.paid_at)) : undefined,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

function mapNotification(row: NotificationRow): NotificationLog {
  return {
    id: row.id,
    tutorId: row.tutor_id,
    animalId: row.animal_id ?? undefined,
    type: row.type,
    channel: row.channel,
    title: row.title,
    message: row.message,
    sentAt: row.sent_at instanceof Date ? row.sent_at.toISOString() : String(row.sent_at),
    status: row.status,
  };
}

export const financialRepository = {
  // Payments
  async findAllPayments(): Promise<Payment[]> {
    const res = await query<PaymentRow>('SELECT * FROM payments ORDER BY created_at DESC');
    return res.rows.map(mapPayment);
  },

  async findPaymentById(id: string): Promise<Payment | null> {
    const res = await query<PaymentRow>('SELECT * FROM payments WHERE id = $1', [id]);
    return res.rows[0] ? mapPayment(res.rows[0]) : null;
  },

  async generateNextReceiptNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const res = await query<{ total: string }>('SELECT COUNT(*)::text AS total FROM payments');
    const nextSeq = Number(res.rows[0]?.total ?? 0) + 1;
    return `VC-${year}-${String(nextSeq).padStart(4, '0')}`;
  },

  async createPayment(pay: Payment): Promise<Payment> {
    const res = await query<PaymentRow>(
      `INSERT INTO payments (
        id, receipt_number, appointment_id, tutor_id, animal_id, description,
        total_amount, discount_amount, final_amount, method, status, paid_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
      RETURNING *`,
      [
        pay.id,
        pay.receiptNumber,
        pay.appointmentId || null,
        pay.tutorId,
        pay.animalId || null,
        pay.description,
        pay.totalAmount,
        pay.discountAmount,
        pay.finalAmount,
        pay.method,
        pay.status,
        pay.paidAt ? new Date(pay.paidAt) : null,
      ]
    );
    return mapPayment(res.rows[0]);
  },

  async updatePayment(id: string, data: Partial<Payment>): Promise<Payment | null> {
    const existing = await this.findPaymentById(id);
    if (!existing) return null;

    const nextStatus = data.status ?? existing.status;
    const paidAt =
      nextStatus === 'Pago'
        ? data.paidAt
          ? new Date(data.paidAt)
          : existing.paidAt
            ? new Date(existing.paidAt)
            : new Date()
        : null;

    const res = await query<PaymentRow>(
      `UPDATE payments
       SET description = $2, total_amount = $3, discount_amount = $4,
           final_amount = $5, method = $6, status = $7, paid_at = $8
       WHERE id = $1
       RETURNING *`,
      [
        id,
        data.description ?? existing.description,
        data.totalAmount ?? existing.totalAmount,
        data.discountAmount ?? existing.discountAmount,
        data.finalAmount ?? existing.finalAmount,
        data.method ?? existing.method,
        nextStatus,
        paidAt,
      ]
    );
    return mapPayment(res.rows[0]);
  },

  // Notifications
  async findAllNotifications(): Promise<NotificationLog[]> {
    const res = await query<NotificationRow>('SELECT * FROM notifications ORDER BY sent_at DESC');
    return res.rows.map(mapNotification);
  },

  async createNotification(notif: NotificationLog): Promise<NotificationLog> {
    const res = await query<NotificationRow>(
      `INSERT INTO notifications (
        id, tutor_id, animal_id, type, channel, title, message, sent_at, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *`,
      [
        notif.id,
        notif.tutorId,
        notif.animalId || null,
        notif.type,
        notif.channel,
        notif.title,
        notif.message,
        notif.sentAt ? new Date(notif.sentAt) : new Date(),
        notif.status,
      ]
    );
    return mapNotification(res.rows[0]);
  },

  // Clinic Config
  async getClinicConfig(): Promise<ClinicConfig> {
    const res = await query<ClinicConfigRow>('SELECT * FROM clinic_config WHERE id = 1');
    const row = res.rows[0];
    if (!row) {
      return {
        clinicName: 'VetCare Centro Clínico & Hospital Veterinário',
        cnpj: '47.518.390/0001-82',
        phone: '(71) 3341-8900',
        email: 'contato@vetcareclinic.com.br',
        address: 'Av. Paulo VI, 1420 - Pituba, Salvador - BA, 41810-001',
        technicalResponsible: {
          name: 'Dra. Camila Vasconcelos',
          crmv: 'CRMV-BA 19450',
          email: 'camila.vasconcelos@vetcareclinic.com.br',
        },
      };
    }
    return {
      clinicName: row.clinic_name,
      cnpj: row.cnpj,
      phone: row.phone,
      email: row.email,
      address: row.address,
      technicalResponsible: {
        name: row.technical_responsible_name,
        crmv: row.technical_responsible_crmv,
        email: row.technical_responsible_email,
      },
    };
  },

  // Reports summary (real PostgreSQL aggregation)
  async getReportsSummary() {
    const [kpiRes, speciesRes, revenueByMethodRes, vetWorkloadRes] = await Promise.all([
      query<{
        total_tutors: string;
        total_animals: string;
        total_appointments: string;
        completed_appointments: string;
        cancelled_appointments: string;
        paid_revenue: string;
        pending_revenue: string;
        overdue_vaccines: string;
      }>(`
        SELECT
          (SELECT COUNT(*) FROM tutors)::text AS total_tutors,
          (SELECT COUNT(*) FROM animals)::text AS total_animals,
          (SELECT COUNT(*) FROM appointments)::text AS total_appointments,
          (SELECT COUNT(*) FROM appointments WHERE status = 'Concluída')::text AS completed_appointments,
          (SELECT COUNT(*) FROM appointments WHERE status = 'Cancelada')::text AS cancelled_appointments,
          (SELECT COALESCE(SUM(final_amount), 0) FROM payments WHERE status = 'Pago')::text AS paid_revenue,
          (SELECT COALESCE(SUM(final_amount), 0) FROM payments WHERE status = 'Pendente')::text AS pending_revenue,
          (SELECT COUNT(*) FROM vaccinations WHERE status IN ('Atrasada', 'Pendente'))::text AS overdue_vaccines
      `),
      query<{ species: string; total: string }>(
        `SELECT species, COUNT(*)::text AS total FROM animals GROUP BY species ORDER BY COUNT(*) DESC`
      ),
      query<{ method: string; total_amount: string; count: string }>(
        `SELECT method, COALESCE(SUM(final_amount), 0)::text AS total_amount, COUNT(*)::text AS count
         FROM payments WHERE status = 'Pago' GROUP BY method ORDER BY SUM(final_amount) DESC`
      ),
      query<{ vet_id: string; vet_name: string; total_appointments: string; completed: string }>(
        `SELECT v.id AS vet_id, v.name AS vet_name,
                COUNT(a.id)::text AS total_appointments,
                COUNT(a.id) FILTER (WHERE a.status = 'Concluída')::text AS completed
         FROM veterinarians v
         LEFT JOIN appointments a ON a.vet_id = v.id
         GROUP BY v.id, v.name
         ORDER BY COUNT(a.id) DESC`
      ),
    ]);

    const kpi = kpiRes.rows[0];
    return {
      kpis: {
        totalTutors: Number(kpi?.total_tutors ?? 0),
        totalAnimals: Number(kpi?.total_animals ?? 0),
        totalAppointments: Number(kpi?.total_appointments ?? 0),
        completedAppointments: Number(kpi?.completed_appointments ?? 0),
        cancelledAppointments: Number(kpi?.cancelled_appointments ?? 0),
        paidRevenue: Number(kpi?.paid_revenue ?? 0),
        pendingRevenue: Number(kpi?.pending_revenue ?? 0),
        overdueVaccines: Number(kpi?.overdue_vaccines ?? 0),
      },
      speciesDistribution: speciesRes.rows.map((r) => ({ species: r.species, total: Number(r.total) })),
      revenueByMethod: revenueByMethodRes.rows.map((r) => ({
        method: r.method,
        totalAmount: Number(r.total_amount),
        count: Number(r.count),
      })),
      vetWorkload: vetWorkloadRes.rows.map((r) => ({
        vetId: r.vet_id,
        vetName: r.vet_name,
        totalAppointments: Number(r.total_appointments),
        completed: Number(r.completed),
      })),
    };
  },
};

