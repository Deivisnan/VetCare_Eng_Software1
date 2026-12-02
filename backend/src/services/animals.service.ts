import crypto from 'crypto';
import { z } from 'zod';
import { AppError } from '../errors/AppError.js';
import { animalsRepository } from '../repositories/animals.repository.js';
import { tutorsRepository } from '../repositories/tutors.repository.js';
import { Animal } from '../types/index.js';

const animalSchema = z.object({
  tutorId: z.string().trim().min(1, 'Selecione o tutor responsável.'),
  name: z.string().trim().min(1, 'O nome do animal é obrigatório.'),
  species: z.enum(['Canina', 'Felina', 'Equina', 'Aves', 'Silvestre', 'Outros']),
  breed: z.string().trim().default('SRD'),
  sex: z.enum(['Macho', 'Fêmea']),
  birthDate: z.string().trim().min(4, 'Informe a data de nascimento.'),
  weightKg: z.coerce.number().min(0, 'O peso deve ser maior ou igual a zero.'),
  coatColor: z.string().trim().default(''),
  isNeutered: z.boolean().default(false),
  microchip: z.string().trim().optional(),
  allergies: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  photoUrl: z.string().trim().optional(),
});

export class AnimalsService {
  async getAll(tutorId?: string, search?: string): Promise<Animal[]> {
    return animalsRepository.findAll(tutorId, search);
  }

  async getById(id: string): Promise<Animal> {
    const animal = await animalsRepository.findById(id);
    if (!animal) {
      throw new AppError('Paciente não encontrado.', 404, 'NOT_FOUND');
    }
    return animal;
  }

  async create(payload: unknown): Promise<Animal> {
    const data = animalSchema.parse(payload);
    const tutor = await tutorsRepository.findById(data.tutorId);
    if (!tutor) {
      throw new AppError('O tutor selecionado não foi encontrado no banco de dados.', 404, 'TUTOR_NOT_FOUND');
    }

    const newAnimal: Animal = {
      id: `anim-${crypto.randomUUID().slice(0, 8)}`,
      ...data,
      createdAt: new Date().toISOString(),
    };
    return animalsRepository.create(newAnimal);
  }

  async update(id: string, payload: unknown): Promise<Animal> {
    const data = animalSchema.partial().parse(payload);
    const updated = await animalsRepository.update(id, data);
    if (!updated) {
      throw new AppError('Paciente não encontrado.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    const deleted = await animalsRepository.delete(id);
    if (!deleted) {
      throw new AppError('Paciente não encontrado.', 404, 'NOT_FOUND');
    }
  }
}

export const animalsService = new AnimalsService();
