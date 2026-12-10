import { query, withTransaction } from '../database/pool.js';
import { ClinicalRecord, Prescription, VaccinationRecord } from '../types/index.js';

interface ClinicalRecordRow {
  id: string;
  appointment_id: string | null;
  animal_id: string;
  vet_id: string;
  date: string;
  chief_complaint: string;
  anamnesis: string;
  physical_exam: ClinicalRecord['physicalExam'];
  diagnosis: string;
  procedures_done: string[];
  clinical_conduct: string;
  attachments: ClinicalRecord['attachments'];
  created_at: Date;
}

interface VaccinationRow {
  id: string;
  animal_id: string;
  vaccine_name: string;
  batch_number: string;
  manufacturer: string | null;
  application_date: string;
  next_dose_date: string;
  vet_id: string;
  status: VaccinationRecord['status'];
  notes: string | null;
  created_at: Date;
}

interface PrescriptionRow {
  id: string;
  clinical_record_id: string | null;
  animal_id: string;
  vet_id: string;
  date: string;
  items: Prescription['items'];
  special_instructions: string | null;
  created_at: Date;
}

function mapRecord(row: ClinicalRecordRow): ClinicalRecord {
  return {
    id: row.id,
    appointmentId: row.appointment_id ?? undefined,
    animalId: row.animal_id,
    vetId: row.vet_id,
    date: row.date,
    chiefComplaint: row.chief_complaint,
    anamnesis: row.anamnesis,
    physicalExam: row.physical_exam || {},
    diagnosis: row.diagnosis,
    proceduresDone: Array.isArray(row.procedures_done) ? row.procedures_done : [],
    clinicalConduct: row.clinical_conduct,
    attachments: Array.isArray(row.attachments) ? row.attachments : [],
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

function mapVaccination(row: VaccinationRow): VaccinationRecord {
  return {
    id: row.id,
    animalId: row.animal_id,
    vaccineName: row.vaccine_name,
    batchNumber: row.batch_number,
    manufacturer: row.manufacturer ?? undefined,
    applicationDate: row.application_date,
    nextDoseDate: row.next_dose_date,
    vetId: row.vet_id,
    status: row.status,
    notes: row.notes ?? undefined,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

function mapPrescription(row: PrescriptionRow): Prescription {
  return {
    id: row.id,
    clinicalRecordId: row.clinical_record_id ?? undefined,
    animalId: row.animal_id,
    vetId: row.vet_id,
    date: row.date,
    items: Array.isArray(row.items) ? row.items : [],
    specialInstructions: row.special_instructions ?? undefined,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export const clinicalRepository = {
  // Clinical Records
  async findAllRecords(animalId?: string): Promise<ClinicalRecord[]> {
    const res = animalId
      ? await query<ClinicalRecordRow>(
          'SELECT * FROM clinical_records WHERE animal_id = $1 ORDER BY created_at DESC',
          [animalId]
        )
      : await query<ClinicalRecordRow>('SELECT * FROM clinical_records ORDER BY created_at DESC');
    return res.rows.map(mapRecord);
  },

  async createRecord(record: ClinicalRecord): Promise<ClinicalRecord> {
    const res = await query<ClinicalRecordRow>(
      `INSERT INTO clinical_records (
        id, appointment_id, animal_id, vet_id, date, chief_complaint, anamnesis,
        physical_exam, diagnosis, procedures_done, clinical_conduct, attachments
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10::jsonb,$11,$12::jsonb)
      RETURNING *`,
      [
        record.id,
        record.appointmentId || null,
        record.animalId,
        record.vetId,
        record.date,
        record.chiefComplaint,
        record.anamnesis,
        JSON.stringify(record.physicalExam || {}),
        record.diagnosis,
        JSON.stringify(record.proceduresDone || []),
        record.clinicalConduct,
        JSON.stringify(record.attachments || []),
      ]
    );
    return mapRecord(res.rows[0]);
  },

  // Atomic transaction to finalize clinical attendance (Record + Optional Vaccine + Optional Prescription + Appointment Concluída + Animal Weight)
  async finalizeAttendance(payload: {
    record: ClinicalRecord;
    vaccination?: VaccinationRecord;
    prescription?: Prescription;
    updateAnimalWeightKg?: number;
  }): Promise<{
    record: ClinicalRecord;
    vaccination?: VaccinationRecord;
    prescription?: Prescription;
  }> {
    return withTransaction(async (client) => {
      const recRes = await client.query<ClinicalRecordRow>(
        `INSERT INTO clinical_records (
          id, appointment_id, animal_id, vet_id, date, chief_complaint, anamnesis,
          physical_exam, diagnosis, procedures_done, clinical_conduct, attachments
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10::jsonb,$11,$12::jsonb)
        RETURNING *`,
        [
          payload.record.id,
          payload.record.appointmentId || null,
          payload.record.animalId,
          payload.record.vetId,
          payload.record.date,
          payload.record.chiefComplaint,
          payload.record.anamnesis,
          JSON.stringify(payload.record.physicalExam || {}),
          payload.record.diagnosis,
          JSON.stringify(payload.record.proceduresDone || []),
          payload.record.clinicalConduct,
          JSON.stringify(payload.record.attachments || []),
        ]
      );

      let savedVaccine: VaccinationRecord | undefined;
      if (payload.vaccination) {
        const vacRes = await client.query<VaccinationRow>(
          `INSERT INTO vaccinations (
            id, animal_id, vaccine_name, batch_number, manufacturer,
            application_date, next_dose_date, vet_id, status, notes
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
          RETURNING *`,
          [
            payload.vaccination.id,
            payload.vaccination.animalId,
            payload.vaccination.vaccineName,
            payload.vaccination.batchNumber,
            payload.vaccination.manufacturer || null,
            payload.vaccination.applicationDate,
            payload.vaccination.nextDoseDate,
            payload.vaccination.vetId,
            payload.vaccination.status,
            payload.vaccination.notes || null,
          ]
        );
        savedVaccine = mapVaccination(vacRes.rows[0]);
      }

      let savedPrescription: Prescription | undefined;
      if (payload.prescription) {
        const prescRes = await client.query<PrescriptionRow>(
          `INSERT INTO prescriptions (
            id, clinical_record_id, animal_id, vet_id, date, items, special_instructions
          ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7)
          RETURNING *`,
          [
            payload.prescription.id,
            payload.record.id,
            payload.prescription.animalId,
            payload.prescription.vetId,
            payload.prescription.date,
            JSON.stringify(payload.prescription.items || []),
            payload.prescription.specialInstructions || null,
          ]
        );
        savedPrescription = mapPrescription(prescRes.rows[0]);
      }

      if (payload.record.appointmentId) {
        await client.query(
          `UPDATE appointments SET status = 'Concluída' WHERE id = $1`,
          [payload.record.appointmentId]
        );
      }

      if (payload.updateAnimalWeightKg && payload.updateAnimalWeightKg > 0) {
        await client.query(
          `UPDATE animals SET weight_kg = $2 WHERE id = $1`,
          [payload.record.animalId, payload.updateAnimalWeightKg]
        );
      }

      return {
        record: mapRecord(recRes.rows[0]),
        vaccination: savedVaccine,
        prescription: savedPrescription,
      };
    });
  },

  // Vaccinations
  async findAllVaccinations(animalId?: string): Promise<VaccinationRecord[]> {
    const res = animalId
      ? await query<VaccinationRow>(
          'SELECT * FROM vaccinations WHERE animal_id = $1 ORDER BY application_date DESC',
          [animalId]
        )
      : await query<VaccinationRow>('SELECT * FROM vaccinations ORDER BY application_date DESC');
    return res.rows.map(mapVaccination);
  },

  async createVaccination(vac: VaccinationRecord): Promise<VaccinationRecord> {
    const res = await query<VaccinationRow>(
      `INSERT INTO vaccinations (
        id, animal_id, vaccine_name, batch_number, manufacturer,
        application_date, next_dose_date, vet_id, status, notes
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *`,
      [
        vac.id,
        vac.animalId,
        vac.vaccineName,
        vac.batchNumber,
        vac.manufacturer || null,
        vac.applicationDate,
        vac.nextDoseDate,
        vac.vetId,
        vac.status,
        vac.notes || null,
      ]
    );
    return mapVaccination(res.rows[0]);
  },

  async updateVaccination(id: string, data: Partial<VaccinationRecord>): Promise<VaccinationRecord | null> {
    const existingRes = await query<VaccinationRow>('SELECT * FROM vaccinations WHERE id = $1', [id]);
    const current = existingRes.rows[0];
    if (!current) return null;

    const res = await query<VaccinationRow>(
      `UPDATE vaccinations
       SET vaccine_name = $2, batch_number = $3, manufacturer = $4,
           application_date = $5, next_dose_date = $6, vet_id = $7,
           status = $8, notes = $9
       WHERE id = $1
       RETURNING *`,
      [
        id,
        data.vaccineName ?? current.vaccine_name,
        data.batchNumber ?? current.batch_number,
        data.manufacturer !== undefined ? data.manufacturer : current.manufacturer,
        data.applicationDate ?? current.application_date,
        data.nextDoseDate ?? current.next_dose_date,
        data.vetId ?? current.vet_id,
        data.status ?? current.status,
        data.notes !== undefined ? data.notes : current.notes,
      ]
    );
    return mapVaccination(res.rows[0]);
  },

  async deleteVaccination(id: string): Promise<boolean> {
    const res = await query('DELETE FROM vaccinations WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  },

  // Prescriptions
  async findAllPrescriptions(animalId?: string): Promise<Prescription[]> {
    const res = animalId
      ? await query<PrescriptionRow>(
          'SELECT * FROM prescriptions WHERE animal_id = $1 ORDER BY created_at DESC',
          [animalId]
        )
      : await query<PrescriptionRow>('SELECT * FROM prescriptions ORDER BY created_at DESC');
    return res.rows.map(mapPrescription);
  },

  async createPrescription(presc: Prescription): Promise<Prescription> {
    const res = await query<PrescriptionRow>(
      `INSERT INTO prescriptions (
        id, clinical_record_id, animal_id, vet_id, date, items, special_instructions
      ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7)
      RETURNING *`,
      [
        presc.id,
        presc.clinicalRecordId || null,
        presc.animalId,
        presc.vetId,
        presc.date,
        JSON.stringify(presc.items || []),
        presc.specialInstructions || null,
      ]
    );
    return mapPrescription(res.rows[0]);
  },

  async deletePrescription(id: string): Promise<boolean> {
    const res = await query('DELETE FROM prescriptions WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  },
};

