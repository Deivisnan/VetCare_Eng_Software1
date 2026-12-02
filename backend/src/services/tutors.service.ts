import crypto from 'crypto';
import { z } from 'zod';
import { AppError } from '../errors/AppError.js';
import { tutorsRepository } from '../repositories/tutors.repository.js';
import { Tutor } from '../types/index.js';

const addressSchema = z.object({
  street: z.string().trim().default(''),
  number: z.string().trim().default(''),
  complement: z.string().trim().optional(),
  neighborhood: z.string().trim().default(''),
  city: z.string().trim().default('Salvador'),
  state: z.string().trim().default('BA'),
  zipCode: z.string().trim().default(''),
});

const tutorSchema = z.object({
  name: z.string().trim().min(2, 'O nome do tutor é obrigatório.'),
  cpf: z.string().trim().min(11, 'Informe um CPF válido.'),
  phone: z.string().trim().min(8, 'O telefone de contato é obrigatório.'),
  email: z.string().trim().email('Informe um e-mail válido.').or(z.literal('')).default(''),
  address: addressSchema.optional().default({
    street: '',
    number: '',
    neighborhood: '',
    city: 'Salvador',
    state: 'BA',
    zipCode: '',
  }),
  notes: z.string().trim().optional(),
});

export class TutorsService {
  async getAll(search?: string): Promise<Tutor[]> {
    return tutorsRepository.findAll(search);
  }

  async getById(id: string): Promise<Tutor> {
    const tutor = await tutorsRepository.findById(id);
    if (!tutor) {
      throw new AppError('Tutor não encontrado.', 404, 'NOT_FOUND');
    }
    return tutor;
  }

  async create(payload: unknown): Promise<Tutor> {
    const data = tutorSchema.parse(payload);
    const newTutor: Tutor = {
      id: `tut-${crypto.randomUUID().slice(0, 8)}`,
      ...data,
      createdAt: new Date().toISOString(),
    };
    return tutorsRepository.create(newTutor);
  }

  async update(id: string, payload: unknown): Promise<Tutor> {
    const data = tutorSchema.partial().parse(payload);
    const updated = await tutorsRepository.update(id, data);
    if (!updated) {
      throw new AppError('Tutor não encontrado.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    const existing = await tutorsRepository.findById(id);
    if (!existing) {
      throw new AppError('Tutor não encontrado.', 404, 'NOT_FOUND');
    }
    const animalCount = await tutorsRepository.countAnimals(id);
    if (animalCount > 0) {
      throw new AppError(
        `Não é possível excluir ${existing.name} pois existem ${animalCount} animal(is) vinculados a este tutor.`,
        409,
        'TUTOR_HAS_ANIMALS'
      );
    }
    await tutorsRepository.delete(id);
  }
}

export const tutorsService = new TutorsService();
