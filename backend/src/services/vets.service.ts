import { dataRepository } from '../repositories/data.repository.js';
import { Veterinarian } from '../types/index.js';

export class VetsService {
  getAll(): Veterinarian[] {
    return dataRepository.getVets();
  }

  getById(id: string): Veterinarian | undefined {
    return dataRepository.getVetById(id);
  }

  create(data: Omit<Veterinarian, 'id'>): Veterinarian {
    if (!data.name || !data.crmv) {
      throw new Error('Nome e CRMV são obrigatórios para cadastro do veterinário.');
    }
    const newVet: Veterinarian = {
      ...data,
      id: `vet-${Date.now()}`
    };
    return dataRepository.saveVet(newVet);
  }

  update(id: string, data: Partial<Veterinarian>): Veterinarian {
    const existing = dataRepository.getVetById(id);
    if (!existing) {
      throw new Error(`Veterinário com ID ${id} não encontrado.`);
    }
    const updated: Veterinarian = {
      ...existing,
      ...data,
      id
    };
    return dataRepository.saveVet(updated);
  }

  delete(id: string): boolean {
    return dataRepository.deleteVet(id);
  }
}

export const vetsService = new VetsService();

