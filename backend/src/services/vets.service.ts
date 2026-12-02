import crypto from 'crypto';
import { z } from 'zod';
import { AppError } from '../errors/AppError.js';
import { vetsRepository } from '../repositories/vets.repository.js';
import { Veterinarian } from '../types/index.js';

const vetSchema = z.object({
  userId: z.string().trim().optional(),
  name: z.string().trim().min(2, 'O nome do veterinário é obrigatório.'),
  crmv: z.string().trim().min(3, 'O número do CRMV é obrigatório.'),
  specialty: z.string().trim().min(2, 'Informe a especialidade clínica.'),
  phone: z.string().trim().default(''),
  email: z.string().trim().email('Informe um e-mail válido.').or(z.literal('')).default(''),
  workingHours: z.string().trim().default('Segunda a Sexta: 08:00 - 18:00'),
  active: z.boolean().default(true),
});

export class VetsService {
  async getAll(): Promise<Veterinarian[]> {
    return vetsRepository.findAll();
  }

  async getById(id: string): Promise<Veterinarian> {
    const vet = await vetsRepository.findById(id);
    if (!vet) {
      throw new AppError('Veterinário não encontrado.', 404, 'NOT_FOUND');
    }
    return vet;
  }

  async create(payload: unknown): Promise<Veterinarian> {
    const data = vetSchema.parse(payload);
    return vetsRepository.create({
      id: `vet-${crypto.randomUUID().slice(0, 8)}`,
      ...data,
    });
  }

  async update(id: string, payload: unknown): Promise<Veterinarian> {
    const data = vetSchema.partial().parse(payload);
    const updated = await vetsRepository.update(id, data);
    if (!updated) {
      throw new AppError('Veterinário não encontrado.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    const deleted = await vetsRepository.delete(id);
    if (!deleted) {
      throw new AppError('Veterinário não encontrado.', 404, 'NOT_FOUND');
    }
  }
}

export const vetsService = new VetsService();
