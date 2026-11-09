import { dataRepository } from '../repositories/data.repository.js';
import { Tutor } from '../types/index.js';

export class TutorsService {
  getAll(search?: string): Tutor[] {
    const tutors = dataRepository.getTutors();
    if (!search || !search.trim()) return tutors;
    const query = search.toLowerCase().trim();
    return tutors.filter(t => 
      t.name.toLowerCase().includes(query) ||
      t.cpf.includes(query) ||
      t.email.toLowerCase().includes(query) ||
      t.phone.includes(query)
    );
  }

  getById(id: string): Tutor | undefined {
    return dataRepository.getTutorById(id);
  }

  create(data: Omit<Tutor, 'id' | 'createdAt'>): Tutor {
    if (!data.name || !data.cpf) {
      throw new Error('Nome e CPF são campos obrigatórios para o tutor.');
    }
    const newTutor: Tutor = {
      ...data,
      id: `tut-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    return dataRepository.saveTutor(newTutor);
  }

  update(id: string, data: Partial<Tutor>): Tutor {
    const existing = dataRepository.getTutorById(id);
    if (!existing) {
      throw new Error(`Tutor com ID ${id} não foi encontrado.`);
    }
    const updated: Tutor = {
      ...existing,
      ...data,
      id
    };
    return dataRepository.saveTutor(updated);
  }

  delete(id: string): boolean {
    const tutor = dataRepository.getTutorById(id);
    if (!tutor) return false;
    // Check if tutor has animals
    const animals = dataRepository.getAnimalsByTutorId(id);
    if (animals.length > 0) {
      throw new Error('Não é possível remover tutor com animais vinculados.');
    }
    return dataRepository.deleteTutor(id);
  }
}

export const tutorsService = new TutorsService();

