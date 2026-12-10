import { query } from '../database/pool.js';
import { Tutor } from '../types/index.js';

interface TutorRow {
  id: string;
  name: string;
  cpf: string;
  phone: string;
  email: string;
  address_street: string;
  address_number: string;
  address_complement: string | null;
  address_neighborhood: string;
  address_city: string;
  address_state: string;
  address_zip_code: string;
  notes: string | null;
  created_at: Date;
}

function mapTutor(row: TutorRow): Tutor {
  return {
    id: row.id,
    name: row.name,
    cpf: row.cpf,
    phone: row.phone,
    email: row.email,
    address: {
      street: row.address_street,
      number: row.address_number,
      complement: row.address_complement ?? undefined,
      neighborhood: row.address_neighborhood,
      city: row.address_city,
      state: row.address_state,
      zipCode: row.address_zip_code,
    },
    notes: row.notes ?? undefined,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export const tutorsRepository = {
  async findAll(search?: string): Promise<Tutor[]> {
    if (search && search.trim()) {
      const q = `%${search.trim()}%`;
      const res = await query<TutorRow>(
        `SELECT * FROM tutors
         WHERE name ILIKE $1 OR cpf ILIKE $1 OR email ILIKE $1 OR phone ILIKE $1
         ORDER BY name ASC`,
        [q]
      );
      return res.rows.map(mapTutor);
    }
    const res = await query<TutorRow>('SELECT * FROM tutors ORDER BY name ASC');
    return res.rows.map(mapTutor);
  },

  async findById(id: string): Promise<Tutor | null> {
    const res = await query<TutorRow>('SELECT * FROM tutors WHERE id = $1', [id]);
    return res.rows[0] ? mapTutor(res.rows[0]) : null;
  },

  async countAnimals(tutorId: string): Promise<number> {
    const res = await query<{ total: string }>('SELECT COUNT(*)::text AS total FROM animals WHERE tutor_id = $1', [tutorId]);
    return Number(res.rows[0]?.total ?? 0);
  },

  async create(tutor: Tutor): Promise<Tutor> {
    const res = await query<TutorRow>(
      `INSERT INTO tutors (
        id, name, cpf, phone, email, address_street, address_number,
        address_complement, address_neighborhood, address_city, address_state,
        address_zip_code, notes
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      RETURNING *`,
      [
        tutor.id,
        tutor.name,
        tutor.cpf,
        tutor.phone,
        tutor.email,
        tutor.address?.street || '',
        tutor.address?.number || '',
        tutor.address?.complement || null,
        tutor.address?.neighborhood || '',
        tutor.address?.city || 'Salvador',
        tutor.address?.state || 'BA',
        tutor.address?.zipCode || '',
        tutor.notes || null,
      ]
    );
    return mapTutor(res.rows[0]);
  },

  async update(id: string, data: Partial<Tutor>): Promise<Tutor | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const mergedAddress = {
      ...existing.address,
      ...(data.address || {}),
    };

    const res = await query<TutorRow>(
      `UPDATE tutors
       SET name = $2, cpf = $3, phone = $4, email = $5,
           address_street = $6, address_number = $7, address_complement = $8,
           address_neighborhood = $9, address_city = $10, address_state = $11,
           address_zip_code = $12, notes = $13
       WHERE id = $1
       RETURNING *`,
      [
        id,
        data.name ?? existing.name,
        data.cpf ?? existing.cpf,
        data.phone ?? existing.phone,
        data.email ?? existing.email,
        mergedAddress.street,
        mergedAddress.number,
        mergedAddress.complement || null,
        mergedAddress.neighborhood,
        mergedAddress.city,
        mergedAddress.state,
        mergedAddress.zipCode,
        data.notes !== undefined ? data.notes : existing.notes || null,
      ]
    );
    return mapTutor(res.rows[0]);
  },

  async delete(id: string): Promise<boolean> {
    const res = await query('DELETE FROM tutors WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  },
};

