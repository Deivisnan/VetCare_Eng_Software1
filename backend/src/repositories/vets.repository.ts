import { query } from '../database/pool.js';
import { Veterinarian } from '../types/index.js';

interface VetRow {
  id: string;
  user_id: string | null;
  name: string;
  crmv: string;
  specialty: string;
  phone: string;
  email: string;
  working_hours: string;
  active: boolean;
}

function mapVet(row: VetRow): Veterinarian {
  return {
    id: row.id,
    userId: row.user_id ?? undefined,
    name: row.name,
    crmv: row.crmv,
    specialty: row.specialty,
    phone: row.phone,
    email: row.email,
    workingHours: row.working_hours,
    active: row.active,
  };
}

export const vetsRepository = {
  async findAll(): Promise<Veterinarian[]> {
    const res = await query<VetRow>('SELECT * FROM veterinarians ORDER BY name ASC');
    return res.rows.map(mapVet);
  },

  async findById(id: string): Promise<Veterinarian | null> {
    const res = await query<VetRow>('SELECT * FROM veterinarians WHERE id = $1', [id]);
    return res.rows[0] ? mapVet(res.rows[0]) : null;
  },

  async create(vet: Veterinarian): Promise<Veterinarian> {
    const res = await query<VetRow>(
      `INSERT INTO veterinarians (id, user_id, name, crmv, specialty, phone, email, working_hours, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [
        vet.id,
        vet.userId || null,
        vet.name,
        vet.crmv,
        vet.specialty,
        vet.phone,
        vet.email,
        vet.workingHours,
        vet.active,
      ]
    );
    return mapVet(res.rows[0]);
  },

  async update(id: string, data: Partial<Veterinarian>): Promise<Veterinarian | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const res = await query<VetRow>(
      `UPDATE veterinarians
       SET user_id = $2, name = $3, crmv = $4, specialty = $5,
           phone = $6, email = $7, working_hours = $8, active = $9
       WHERE id = $1
       RETURNING *`,
      [
        id,
        data.userId !== undefined ? data.userId : existing.userId || null,
        data.name ?? existing.name,
        data.crmv ?? existing.crmv,
        data.specialty ?? existing.specialty,
        data.phone ?? existing.phone,
        data.email ?? existing.email,
        data.workingHours ?? existing.workingHours,
        data.active ?? existing.active,
      ]
    );
    return mapVet(res.rows[0]);
  },

  async delete(id: string): Promise<boolean> {
    const res = await query('DELETE FROM veterinarians WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  },
};

