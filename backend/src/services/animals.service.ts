import { dataRepository } from '../repositories/data.repository.js';
import { Animal } from '../types/index.js';

export class AnimalsService {
  getAll(tutorId?: string, search?: string): Animal[] {
    let animals = dataRepository.getAnimals();
    if (tutorId) {
      animals = animals.filter(a => a.tutorId === tutorId);
    }
    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      animals = animals.filter(a => 
        a.name.toLowerCase().includes(q) ||
        a.breed.toLowerCase().includes(q) ||
        a.species.toLowerCase().includes(q) ||
        (a.microchip && a.microchip.includes(q))
      );
    }
    return animals;
  }

  getById(id: string): Animal | undefined {
    return dataRepository.getAnimalById(id);
  }

  create(data: Omit<Animal, 'id' | 'createdAt'>): Animal {
    if (!data.name || !data.species || !data.tutorId) {
      throw new Error('Nome, espécie e tutorId são obrigatórios.');
    }
    const tutor = dataRepository.getTutorById(data.tutorId);
    if (!tutor) {
      throw new Error(`Tutor associado (${data.tutorId}) não encontrado.`);
    }
    const newAnimal: Animal = {
      ...data,
      id: `anim-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    return dataRepository.saveAnimal(newAnimal);
  }

  update(id: string, data: Partial<Animal>): Animal {
    const existing = dataRepository.getAnimalById(id);
    if (!existing) {
      throw new Error(`Animal com ID ${id} não encontrado.`);
    }
    const updated: Animal = {
      ...existing,
      ...data,
      id
    };
    return dataRepository.saveAnimal(updated);
  }

  delete(id: string): boolean {
    return dataRepository.deleteAnimal(id);
  }
}

export const animalsService = new AnimalsService();

