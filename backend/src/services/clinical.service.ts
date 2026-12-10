import crypto from 'crypto';
import { z } from 'zod';
import { AppError } from '../errors/AppError.js';
import { clinicalRepository } from '../repositories/clinical.repository.js';
import { ClinicalRecord, Prescription, VaccinationRecord } from '../types/index.js';

const physicalExamSchema = z.object({
  temperatureC: z.coerce.number().optional(),
  weightKg: z.coerce.number().optional(),
  heartRateBpm: z.coerce.number().optional(),
  respiratoryRateRpm: z.coerce.number().optional(),
  mucosa: z.enum(['Normocoradas', 'Pálidas', 'Ictéricas', 'Cianóticas', 'Congestas']).optional(),
  hydration: z
    .enum([
      'Normal',
      'Desidratado leve (5%)',
      'Desidratado moderado (7-8%)',
      'Desidratado grave (>10%)',
    ])
    .optional(),
  notes: z.string().optional(),
});

const clinicalRecordSchema = z.object({
  appointmentId: z.string().optional(),
  animalId: z.string().min(1, 'Paciente é obrigatório.'),
  vetId: z.string().min(1, 'Veterinário é obrigatório.'),
  date: z.string().optional(),
  chiefComplaint: z.string().trim().min(2, 'Informe a queixa principal.'),
  anamnesis: z.string().trim().default(''),
  physicalExam: physicalExamSchema.default({}),
  diagnosis: z.string().trim().min(2, 'Informe o diagnóstico clínico.'),
  proceduresDone: z.array(z.string()).default([]),
  clinicalConduct: z.string().trim().default(''),
  attachments: z.array(z.object({ name: z.string(), type: z.string(), date: z.string() })).optional().default([]),
});

const vaccinationSchema = z.object({
  animalId: z.string().min(1, 'Selecione o paciente.'),
  vaccineName: z.string().trim().min(2, 'Informe o nome da vacina.'),
  batchNumber: z.string().trim().min(1, 'Informe o lote da vacina.'),
  manufacturer: z.string().trim().optional(),
  applicationDate: z.string().trim().min(8, 'Informe a data de aplicação.'),
  nextDoseDate: z.string().trim().min(8, 'Informe a data da próxima dose.'),
  vetId: z.string().min(1, 'Selecione o veterinário responsável.'),
  status: z.enum(['Aplicada', 'Pendente', 'Atrasada']).default('Aplicada'),
  notes: z.string().trim().optional(),
});

const prescriptionItemSchema = z.object({
  id: z.string().optional(),
  medication: z.string().trim().min(1, 'Informe o medicamento.'),
  dosage: z.string().trim().min(1, 'Informe a dosagem.'),
  route: z.enum(['Oral', 'Tópica', 'Subcutânea', 'Intramuscular', 'Intravenosa', 'Oftálmica', 'Otológica']),
  frequency: z.string().trim().min(1, 'Informe a frequência.'),
  duration: z.string().trim().min(1, 'Informe a duração.'),
  instructions: z.string().trim().optional(),
});

const prescriptionSchema = z.object({
  clinicalRecordId: z.string().optional(),
  animalId: z.string().min(1, 'Selecione o paciente.'),
  vetId: z.string().min(1, 'Selecione o veterinário.'),
  date: z.string().optional(),
  items: z.array(prescriptionItemSchema).min(1, 'Inclua ao menos um medicamento na prescrição.'),
  specialInstructions: z.string().trim().optional(),
});

const finalizeAttendanceSchema = z.object({
  record: clinicalRecordSchema,
  vaccination: vaccinationSchema.optional(),
  prescription: prescriptionSchema.optional(),
  updateAnimalWeightKg: z.coerce.number().optional(),
});

export class ClinicalService {
  // Clinical Records
  async getRecords(animalId?: string): Promise<ClinicalRecord[]> {
    return clinicalRepository.findAllRecords(animalId);
  }

  async createRecord(payload: unknown): Promise<ClinicalRecord> {
    const data = clinicalRecordSchema.parse(payload);
    const now = new Date();
    const formattedDate =
      data.date ||
      `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;

    return clinicalRepository.createRecord({
      id: `rec-${crypto.randomUUID().slice(0, 8)}`,
      ...data,
      date: formattedDate,
      createdAt: now.toISOString(),
    });
  }

  async finalizeAttendance(payload: unknown) {
    const parsed = finalizeAttendanceSchema.parse(payload);
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const formattedDate =
      parsed.record.date || `${todayStr} ${now.toTimeString().slice(0, 5)}`;

    const recordId = `rec-${crypto.randomUUID().slice(0, 8)}`;

    const record: ClinicalRecord = {
      id: recordId,
      ...parsed.record,
      date: formattedDate,
      createdAt: now.toISOString(),
    };

    const vaccination: VaccinationRecord | undefined = parsed.vaccination
      ? {
          id: `vac-${crypto.randomUUID().slice(0, 8)}`,
          ...parsed.vaccination,
          createdAt: now.toISOString(),
        }
      : undefined;

    const prescription: Prescription | undefined = parsed.prescription
      ? {
          id: `presc-${crypto.randomUUID().slice(0, 8)}`,
          ...parsed.prescription,
          clinicalRecordId: recordId,
          date: parsed.prescription.date || todayStr,
          items: parsed.prescription.items.map((item, index) => ({
            ...item,
            id: item.id || `item-${Date.now()}-${index}`,
          })),
          createdAt: now.toISOString(),
        }
      : undefined;

    return clinicalRepository.finalizeAttendance({
      record,
      vaccination,
      prescription,
      updateAnimalWeightKg: parsed.updateAnimalWeightKg,
    });
  }

  // Vaccinations
  async getVaccinations(animalId?: string): Promise<VaccinationRecord[]> {
    return clinicalRepository.findAllVaccinations(animalId);
  }

  async createVaccination(payload: unknown): Promise<VaccinationRecord> {
    const data = vaccinationSchema.parse(payload);
    return clinicalRepository.createVaccination({
      id: `vac-${crypto.randomUUID().slice(0, 8)}`,
      ...data,
      createdAt: new Date().toISOString(),
    });
  }

  async updateVaccination(id: string, payload: unknown): Promise<VaccinationRecord> {
    const data = vaccinationSchema.partial().parse(payload);
    const updated = await clinicalRepository.updateVaccination(id, data);
    if (!updated) {
      throw new AppError('Registro de vacinação não encontrado.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  async deleteVaccination(id: string): Promise<void> {
    const deleted = await clinicalRepository.deleteVaccination(id);
    if (!deleted) {
      throw new AppError('Registro de vacinação não encontrado.', 404, 'NOT_FOUND');
    }
  }

  // Prescriptions
  async getPrescriptions(animalId?: string): Promise<Prescription[]> {
    return clinicalRepository.findAllPrescriptions(animalId);
  }

  async createPrescription(payload: unknown): Promise<Prescription> {
    const data = prescriptionSchema.parse(payload);
    const todayStr = new Date().toISOString().split('T')[0];

    return clinicalRepository.createPrescription({
      id: `presc-${crypto.randomUUID().slice(0, 8)}`,
      ...data,
      date: data.date || todayStr,
      items: data.items.map((item, idx) => ({
        ...item,
        id: item.id || `item-${Date.now()}-${idx}`,
      })),
      createdAt: new Date().toISOString(),
    });
  }

  async deletePrescription(id: string): Promise<void> {
    const deleted = await clinicalRepository.deletePrescription(id);
    if (!deleted) {
      throw new AppError('Prescrição médica não encontrada.', 404, 'NOT_FOUND');
    }
  }
}

export const clinicalService = new ClinicalService();

