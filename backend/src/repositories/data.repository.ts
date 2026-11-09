import {
  User,
  Tutor,
  Animal,
  Veterinarian,
  Appointment,
  ClinicalRecord,
  VaccinationRecord,
  Prescription,
  Payment,
  NotificationLog,
  ClinicConfig
} from '../types/index.js';

export const INITIAL_CLINIC_CONFIG: ClinicConfig = {
  clinicName: 'VetCare Clínica & Hospital Veterinário',
  cnpj: '34.892.102/0001-44',
  phone: '(71) 3283-7000',
  email: 'contato@vetcare.ufba.br',
  address: 'Av. Adhemar de Barros, s/n - Ondina, Salvador - BA, 40170-110',
  technicalResponsible: {
    name: 'Dra. Larissa Barbosa Leôncio Pinheiro',
    crmv: 'CRMV-BA 14820',
    email: 'larissa.leoncio@ufba.br'
  }
};

export const INITIAL_USERS: User[] = [
  {
    id: 'user-1',
    name: 'Dra. Larissa Pinheiro',
    email: 'larissa.leoncio@ufba.br',
    role: 'veterinario',
    crmv: 'CRMV-BA 14820',
    active: true,
    phone: '(71) 98844-1234',
    createdAt: '2026-01-10T08:00:00Z'
  },
  {
    id: 'user-2',
    name: 'Roberto Lima',
    email: 'recepcao@vetcare.com.br',
    role: 'recepcionista',
    active: true,
    phone: '(71) 99123-4567',
    createdAt: '2026-01-12T09:00:00Z'
  },
  {
    id: 'user-3',
    name: 'Carlos Mendes',
    email: 'admin@vetcare.com.br',
    role: 'admin',
    active: true,
    phone: '(71) 98765-4321',
    createdAt: '2026-01-05T08:00:00Z'
  },
  {
    id: 'user-4',
    name: 'Dr. Gabriel Silveira',
    email: 'gabriel.vet@vetcare.com.br',
    role: 'veterinario',
    crmv: 'CRMV-BA 16290',
    active: true,
    phone: '(71) 99877-3322',
    createdAt: '2026-02-01T10:00:00Z'
  }
];

export const INITIAL_VETERINARIANS: Veterinarian[] = [
  {
    id: 'vet-1',
    userId: 'user-1',
    name: 'Dra. Larissa Barbosa Leôncio Pinheiro',
    crmv: 'CRMV-BA 14820',
    specialty: 'Clínica Médica de Pequenos Animais & Ultrassonografia',
    phone: '(71) 98844-1234',
    email: 'larissa.leoncio@ufba.br',
    workingHours: 'Segunda a Sexta: 08:00 - 18:00 | Sábado: 08:00 - 12:00',
    active: true
  },
  {
    id: 'vet-2',
    userId: 'user-4',
    name: 'Dr. Gabriel Silveira',
    crmv: 'CRMV-BA 16290',
    specialty: 'Cirurgia Veterinária e Traumatologia',
    phone: '(71) 99877-3322',
    email: 'gabriel.vet@vetcare.com.br',
    workingHours: 'Terça a Sábado: 09:00 - 17:00',
    active: true
  },
  {
    id: 'vet-3',
    name: 'Dra. Mariana Duarte',
    crmv: 'CRMV-BA 18910',
    specialty: 'Dermatologia Veterinária e Medicina Felina',
    phone: '(71) 99344-8899',
    email: 'mariana.duarte@vetcare.com.br',
    workingHours: 'Segunda, Quarta e Sexta: 10:00 - 19:00',
    active: true
  }
];

export const INITIAL_TUTORS: Tutor[] = [
  {
    id: 'tut-1',
    name: 'Maria Clara Santos',
    cpf: '456.789.123-00',
    phone: '(71) 99234-5678',
    email: 'mariaclara.santos@email.com',
    address: {
      street: 'Rua das Hortênsias',
      number: '142',
      neighborhood: 'Pituba',
      city: 'Salvador',
      state: 'BA',
      zipCode: '41810-010'
    },
    notes: 'Tutora muito atenciosa, prefere contato por WhatsApp.',
    createdAt: '2026-02-10T14:30:00Z'
  },
  {
    id: 'tut-2',
    name: 'Carlos Eduardo Silva',
    cpf: '234.567.890-11',
    phone: '(71) 98711-2233',
    email: 'carloseduardo.silva@email.com',
    address: {
      street: 'Alameda das Espatódeas',
      number: '560',
      complement: 'Apto 402',
      neighborhood: 'Caminho das Árvores',
      city: 'Salvador',
      state: 'BA',
      zipCode: '41820-460'
    },
    notes: 'Possui plano de vacinação anual ativo.',
    createdAt: '2026-02-15T11:00:00Z'
  },
  {
    id: 'tut-3',
    name: 'Juliana Peixoto',
    cpf: '890.123.456-22',
    phone: '(71) 99655-4433',
    email: 'ju.peixoto@email.com',
    address: {
      street: 'Av. Paulo VI',
      number: '880',
      neighborhood: 'Pituba',
      city: 'Salvador',
      state: 'BA',
      zipCode: '41810-001'
    },
    notes: 'Tutora de dois gatos resgatados.',
    createdAt: '2026-03-01T09:20:00Z'
  },
  {
    id: 'tut-4',
    name: 'Fernando Almeida',
    cpf: '321.654.987-33',
    phone: '(71) 98899-7711',
    email: 'fernando.almeida@email.com',
    address: {
      street: 'Rua Sabino Silva',
      number: '215',
      neighborhood: 'Jardim Apipema',
      city: 'Salvador',
      state: 'BA',
      zipCode: '40155-250'
    },
    notes: 'Contato de emergência adicional: (71) 3331-9000',
    createdAt: '2026-03-12T16:00:00Z'
  }
];

export const INITIAL_ANIMALS: Animal[] = [
  {
    id: 'anim-1',
    tutorId: 'tut-1',
    name: 'Thor',
    species: 'Canina',
    breed: 'Golden Retriever',
    sex: 'Macho',
    birthDate: '2021-04-15',
    weightKg: 32.5,
    coatColor: 'Dourado claro',
    isNeutered: true,
    microchip: '981098102384756',
    allergies: 'Sensibilidade a frango e picada de pulga',
    notes: 'Muito dócil, adora petiscos.',
    createdAt: '2026-02-10T14:40:00Z'
  },
  {
    id: 'anim-2',
    tutorId: 'tut-1',
    name: 'Mel',
    species: 'Canina',
    breed: 'Spitz Alemão (Lulu da Pomerânia)',
    sex: 'Fêmea',
    birthDate: '2023-01-20',
    weightKg: 3.2,
    coatColor: 'Laranja / Creme',
    isNeutered: false,
    microchip: '981098109923841',
    allergies: 'Nenhuma alergia conhecida',
    notes: 'Brava ao cortar unhas.',
    createdAt: '2026-02-10T14:50:00Z'
  },
  {
    id: 'anim-3',
    tutorId: 'tut-2',
    name: 'Luna',
    species: 'Felina',
    breed: 'Siamês',
    sex: 'Fêmea',
    birthDate: '2022-08-10',
    weightKg: 4.1,
    coatColor: 'Seal Point',
    isNeutered: true,
    microchip: '981098105566778',
    notes: 'Exclusivamente domiciliar (indoor).',
    createdAt: '2026-02-15T11:15:00Z'
  },
  {
    id: 'anim-4',
    tutorId: 'tut-3',
    name: 'Simba',
    species: 'Felina',
    breed: 'Sem Raça Definida (SRD)',
    sex: 'Macho',
    birthDate: '2020-11-05',
    weightKg: 5.6,
    coatColor: 'Tigrado amarelo / Laranja',
    isNeutered: true,
    allergies: 'Histórico de dermatite atópica sazonal',
    notes: 'Gato resgatado do campus Ondina.',
    createdAt: '2026-03-01T09:35:00Z'
  },
  {
    id: 'anim-5',
    tutorId: 'tut-4',
    name: 'Bob',
    species: 'Canina',
    breed: 'Bulldog Francês',
    sex: 'Macho',
    birthDate: '2022-03-18',
    weightKg: 12.8,
    coatColor: 'Fawn com máscara preta',
    isNeutered: true,
    microchip: '981098107712349',
    allergies: 'Intolerância a corantes artificiais e propofol em cirurgia prévia',
    notes: 'Atenção com síndrome braquicefálica em dias quentes.',
    createdAt: '2026-03-12T16:20:00Z'
  }
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-1',
    animalId: 'anim-1',
    tutorId: 'tut-1',
    vetId: 'vet-1',
    date: '2026-03-20',
    time: '09:00',
    durationMinutes: 45,
    type: 'Rotina',
    status: 'Concluída',
    reason: 'Check-up anual geriátrico e coleta de exames laboratoriais.',
    cost: 180.00,
    paymentId: 'pay-1',
    createdAt: '2026-03-15T10:00:00Z'
  },
  {
    id: 'apt-2',
    animalId: 'anim-3',
    tutorId: 'tut-2',
    vetId: 'vet-1',
    date: '2026-03-24',
    time: '10:30',
    durationMinutes: 30,
    type: 'Vacinação',
    status: 'Concluída',
    reason: 'Aplicação da vacina quádrupla felina (V4) e antirrábica.',
    cost: 130.00,
    paymentId: 'pay-2',
    createdAt: '2026-03-18T14:20:00Z'
  },
  {
    id: 'apt-3',
    animalId: 'anim-5',
    tutorId: 'tut-4',
    vetId: 'vet-2',
    date: '2026-03-25',
    time: '14:00',
    durationMinutes: 60,
    type: 'Especialista',
    status: 'Concluída',
    reason: 'Avaliação de claudicação intermitente em membro pélvico esquerdo.',
    cost: 250.00,
    paymentId: 'pay-3',
    createdAt: '2026-03-20T11:00:00Z'
  },
  {
    id: 'apt-4',
    animalId: 'anim-4',
    tutorId: 'tut-3',
    vetId: 'vet-3',
    date: '2026-03-28',
    time: '11:00',
    durationMinutes: 45,
    type: 'Rotina',
    status: 'Concluída',
    reason: 'Prurido intenso na região cervical e descamação.',
    cost: 200.00,
    paymentId: 'pay-4',
    createdAt: '2026-03-22T08:30:00Z'
  },
  {
    id: 'apt-5',
    animalId: 'anim-2',
    tutorId: 'tut-1',
    vetId: 'vet-1',
    date: '2026-03-31',
    time: '15:00',
    durationMinutes: 30,
    type: 'Rotina',
    status: 'Agendada',
    reason: 'Consulta profilática e pesagem de rotina.',
    cost: 160.00,
    createdAt: '2026-03-25T16:00:00Z'
  }
];

class DataRepository {
  private users: User[] = [...INITIAL_USERS];
  private tutors: Tutor[] = [...INITIAL_TUTORS];
  private animals: Animal[] = [...INITIAL_ANIMALS];
  private vets: Veterinarian[] = [...INITIAL_VETERINARIANS];
  private appointments: Appointment[] = [...INITIAL_APPOINTMENTS];
  private records: ClinicalRecord[] = [];
  private vaccinations: VaccinationRecord[] = [];
  private prescriptions: Prescription[] = [];
  private payments: Payment[] = [];
  private notifications: NotificationLog[] = [];
  private clinicConfig: ClinicConfig = { ...INITIAL_CLINIC_CONFIG };

  // Users
  getUsers(): User[] { return [...this.users]; }
  getUserById(id: string): User | undefined { return this.users.find(u => u.id === id); }
  getUserByEmail(email: string): User | undefined { return this.users.find(u => u.email.toLowerCase() === email.toLowerCase()); }
  saveUser(user: User): User {
    const idx = this.users.findIndex(u => u.id === user.id);
    if (idx >= 0) {
      this.users[idx] = user;
    } else {
      this.users.push(user);
    }
    return user;
  }
  deleteUser(id: string): boolean {
    const prevLen = this.users.length;
    this.users = this.users.filter(u => u.id !== id);
    return this.users.length < prevLen;
  }

  // Tutors
  getTutors(): Tutor[] { return [...this.tutors]; }
  getTutorById(id: string): Tutor | undefined { return this.tutors.find(t => t.id === id); }
  saveTutor(tutor: Tutor): Tutor {
    const idx = this.tutors.findIndex(t => t.id === tutor.id);
    if (idx >= 0) {
      this.tutors[idx] = tutor;
    } else {
      this.tutors.push(tutor);
    }
    return tutor;
  }
  deleteTutor(id: string): boolean {
    const prevLen = this.tutors.length;
    this.tutors = this.tutors.filter(t => t.id !== id);
    return this.tutors.length < prevLen;
  }

  // Animals
  getAnimals(): Animal[] { return [...this.animals]; }
  getAnimalById(id: string): Animal | undefined { return this.animals.find(a => a.id === id); }
  getAnimalsByTutorId(tutorId: string): Animal[] { return this.animals.filter(a => a.tutorId === tutorId); }
  saveAnimal(animal: Animal): Animal {
    const idx = this.animals.findIndex(a => a.id === animal.id);
    if (idx >= 0) {
      this.animals[idx] = animal;
    } else {
      this.animals.push(animal);
    }
    return animal;
  }
  deleteAnimal(id: string): boolean {
    const prevLen = this.animals.length;
    this.animals = this.animals.filter(a => a.id !== id);
    return this.animals.length < prevLen;
  }

  // Veterinarians
  getVets(): Veterinarian[] { return [...this.vets]; }
  getVetById(id: string): Veterinarian | undefined { return this.vets.find(v => v.id === id); }
  saveVet(vet: Veterinarian): Veterinarian {
    const idx = this.vets.findIndex(v => v.id === vet.id);
    if (idx >= 0) {
      this.vets[idx] = vet;
    } else {
      this.vets.push(vet);
    }
    return vet;
  }
  deleteVet(id: string): boolean {
    const prevLen = this.vets.length;
    this.vets = this.vets.filter(v => v.id !== id);
    return this.vets.length < prevLen;
  }

  // Appointments
  getAppointments(): Appointment[] { return [...this.appointments]; }
  getAppointmentById(id: string): Appointment | undefined { return this.appointments.find(a => a.id === id); }
  saveAppointment(appointment: Appointment): Appointment {
    const idx = this.appointments.findIndex(a => a.id === appointment.id);
    if (idx >= 0) {
      this.appointments[idx] = appointment;
    } else {
      this.appointments.push(appointment);
    }
    return appointment;
  }
  deleteAppointment(id: string): boolean {
    const prevLen = this.appointments.length;
    this.appointments = this.appointments.filter(a => a.id !== id);
    return this.appointments.length < prevLen;
  }

  // Clinic Config
  getClinicConfig(): ClinicConfig { return { ...this.clinicConfig }; }
}

export const dataRepository = new DataRepository();

