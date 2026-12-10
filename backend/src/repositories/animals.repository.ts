import { query } from '../database/pool.js';
import { Animal } from '../types/index.js';

interface AnimalRow {
  id: string;
  tutor_id: string;
  name: string;
  species: Animal['species'];
  breed: string;
  sex: Animal['sex'];
  birth_date: string;
  weight_kg: string | number;
  coat_color: string;
  is_neutered: boolean;
  microchip: string | null;
  allergies: string | null;
  notes: string | null;
  photo_url: string | null;
  created_at: Date;
}

function mapAnimal(row: AnimalRow): Animal {
  return {
    id: row.id,
    tutorId: row.tutor_id,
    name: row.name,
    species: row.species,
    breed: row.breed,
    sex: row.sex,
    birthDate: row.birth_date,
    weightKg: Number(row.weight_kg),
    coatColor: row.coat_color,
    isNeutered: row.is_neutered,
    microchip: row.microchip ?? undefined,
    allergies: row.allergies ?? undefined,
    notes: row.notes ?? undefined,
    photoUrl: row.photo_url ?? undefined,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export const animalsRepository = {
  async findAll(tutorId?: string, search?: string): Promise<Animal[]> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (tutorId) {
      params.push(tutorId);
      conditions.push(`tutor_id = $${params.length}`);
    }
    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(
        `(name ILIKE $${params.length} OR breed ILIKE $${params.length} OR species ILIKE $${params.length} OR COALESCE(microchip, '') ILIKE $${params.length})`
      );
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const res = await query<AnimalRow>(`SELECT * FROM animals ${where} ORDER BY name ASC`, params);
    return res.rows.map(mapAnimal);
  },

  async findById(id: string): Promise<Animal | null> {
    const res = await query<AnimalRow>('SELECT * FROM animals WHERE id = $1', [id]);
    return res.rows[0] ? mapAnimal(res.rows[0]) : null;
  },

  async create(animal: Animal): Promise<Animal> {
    const res = await query<AnimalRow>(
      `INSERT INTO animals (
        id, tutor_id, name, species, breed, sex, birth_date, weight_kg,
        coat_color, is_neutered, microchip, allergies, notes, photo_url
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
      RETURNING *`,
      [
        animal.id,
        animal.tutorId,
        animal.name,
        animal.species,
        animal.breed || 'SRD',
        animal.sex,
        animal.birthDate,
        animal.weightKg,
        animal.coatColor || '',
        animal.isNeutered,
        animal.microchip || null,
        animal.allergies || null,
        animal.notes || null,
        animal.photoUrl || null,
      ]
    );
    return mapAnimal(res.rows[0]);
  },

  async update(id: string, data: Partial<Animal>): Promise<Animal | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const res = await query<AnimalRow>(
      `UPDATE animals
       SET tutor_id = $2, name = $3, species = $4, breed = $5, sex = $6,
           birth_date = $7, weight_kg = $8, coat_color = $9, is_neutered = $10,
           microchip = $11, allergies = $12, notes = $13, photo_url = $14
       WHERE id = $1
       RETURNING *`,
      [
        id,
        data.tutorId ?? existing.tutorId,
        data.name ?? existing.name,
        data.species ?? existing.species,
        data.breed ?? existing.breed,
        data.sex ?? existing.sex,
        data.birthDate ?? existing.birthDate,
        data.weightKg ?? existing.weightKg,
        data.coatColor ?? existing.coatColor,
        data.isNeutered ?? existing.isNeutered,
        data.microchip !== undefined ? data.microchip : existing.microchip || null,
        data.allergies !== undefined ? data.allergies : existing.allergies || null,
        data.notes !== undefined ? data.notes : existing.notes || null,
        data.photoUrl !== undefined ? data.photoUrl : existing.photoUrl || null,
      ]
    );
    return mapAnimal(res.rows[0]);
  },

  async delete(id: string): Promise<boolean> {
    const res = await query('DELETE FROM animals WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  },
};

