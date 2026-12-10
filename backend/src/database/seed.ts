import bcrypt from 'bcryptjs';
import { withTransaction, waitForDatabase, closePool } from './pool.js';
import { runMigrations } from './migrate.js';

function offsetDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
}

function offsetIso(daysOffset: number, hours = 10): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hours, 0, 0, 0);
  return d.toISOString();
}

export async function seedDatabase(reset = false): Promise<void> {
  await waitForDatabase();
  await runMigrations();

  const adminPasswordHash = await bcrypt.hash('Admin@2026', 10);
  const vetPasswordHash = await bcrypt.hash('Vet@2026', 10);
  const recepPasswordHash = await bcrypt.hash('Recep@2026', 10);

  await withTransaction(async (client) => {
    if (reset) {
      await client.query(`
        TRUNCATE TABLE
          notifications,
          payments,
          prescriptions,
          vaccinations,
          clinical_records,
          appointments,
          animals,
          tutors,
          veterinarians,
          password_reset_tokens,
          users,
          clinic_config
        CASCADE;
      `);
    }

    // 1. Configuração Institucional da Clínica
    await client.query(
      `INSERT INTO clinic_config (
        id, clinic_name, cnpj, phone, email, address,
        technical_responsible_name, technical_responsible_crmv, technical_responsible_email
      ) VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (id) DO NOTHING`,
      [
        'VetCare Centro Clínico & Hospital Veterinário',
        '47.518.390/0001-82',
        '(71) 3341-8900',
        'contato@vetcareclinic.com.br',
        'Av. Paulo VI, 1420 - Pituba, Salvador - BA, 41810-001',
        'Dra. Camila Vasconcelos',
        'CRMV-BA 19450',
        'camila.vasconcelos@vetcareclinic.com.br',
      ]
    );

    // 2. Usuários do Sistema (Novas credenciais de produção com hash bcrypt)
    const users = [
      {
        id: 'usr-admin-01',
        name: 'Ricardo Nogueira',
        email: 'ricardo.nogueira@vetcareclinic.com.br',
        passwordHash: adminPasswordHash,
        role: 'admin',
        phone: '(71) 99104-8820',
        crmv: null,
      },
      {
        id: 'usr-vet-01',
        name: 'Dra. Camila Vasconcelos',
        email: 'camila.vasconcelos@vetcareclinic.com.br',
        passwordHash: vetPasswordHash,
        role: 'veterinario',
        phone: '(71) 99218-4410',
        crmv: 'CRMV-BA 19450',
      },
      {
        id: 'usr-vet-02',
        name: 'Dr. Henrique Bastos',
        email: 'henrique.bastos@vetcareclinic.com.br',
        passwordHash: vetPasswordHash,
        role: 'veterinario',
        phone: '(71) 99377-6105',
        crmv: 'CRMV-BA 20812',
      },
      {
        id: 'usr-recep-01',
        name: 'Beatriz Santana',
        email: 'beatriz.santana@vetcareclinic.com.br',
        passwordHash: recepPasswordHash,
        role: 'recepcionista',
        phone: '(71) 99455-2390',
        crmv: null,
      },
    ];

    for (const u of users) {
      await client.query(
        `INSERT INTO users (id, name, email, password_hash, role, active, phone, crmv)
         VALUES ($1, $2, $3, $4, $5, TRUE, $6, $7)
         ON CONFLICT (id) DO NOTHING`,
        [u.id, u.name, u.email, u.passwordHash, u.role, u.phone, u.crmv]
      );
    }

    // 3. Corpo Clínico (Veterinários)
    const vets = [
      {
        id: 'vet-01',
        userId: 'usr-vet-01',
        name: 'Dra. Camila Vasconcelos',
        crmv: 'CRMV-BA 19450',
        specialty: 'Clínica Médica de Pequenos Animais & Ultrassonografia',
        phone: '(71) 99218-4410',
        email: 'camila.vasconcelos@vetcareclinic.com.br',
        workingHours: 'Segunda a Sexta: 08:00 - 18:00 | Sábado: 08:00 - 12:00',
      },
      {
        id: 'vet-02',
        userId: 'usr-vet-02',
        name: 'Dr. Henrique Bastos',
        crmv: 'CRMV-BA 20812',
        specialty: 'Cirurgia Geral, Ortopedia & Traumatologia Veterinária',
        phone: '(71) 99377-6105',
        email: 'henrique.bastos@vetcareclinic.com.br',
        workingHours: 'Terça a Sábado: 09:00 - 18:00',
      },
      {
        id: 'vet-03',
        userId: null,
        name: 'Dra. Patrícia Medeiros',
        crmv: 'CRMV-BA 21340',
        specialty: 'Dermatologia Veterinária & Medicina Felina',
        phone: '(71) 99612-7740',
        email: 'patricia.medeiros@vetcareclinic.com.br',
        workingHours: 'Segunda, Quarta e Sexta: 10:00 - 19:00',
      },
    ];

    for (const v of vets) {
      await client.query(
        `INSERT INTO veterinarians (id, user_id, name, crmv, specialty, phone, email, working_hours, active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE)
         ON CONFLICT (id) DO NOTHING`,
        [v.id, v.userId, v.name, v.crmv, v.specialty, v.phone, v.email, v.workingHours]
      );
    }

    // 4. Tutores (Clientes)
    const tutors = [
      {
        id: 'tut-01',
        name: 'Helena Mascarenhas',
        cpf: '384.912.605-14',
        phone: '(71) 99241-8301',
        email: 'helena.mascarenhas@outlook.com',
        street: 'Rua Amazonas',
        number: '318',
        complement: 'Apto 704',
        neighborhood: 'Pituba',
        city: 'Salvador',
        state: 'BA',
        zipCode: '41830-380',
        notes: 'Prefere confirmação de agenda por WhatsApp com 24h de antecedência.',
      },
      {
        id: 'tut-02',
        name: 'Eduardo Cavalcanti',
        cpf: '619.204.738-90',
        phone: '(71) 98830-4512',
        email: 'eduardo.cavalcanti@gmail.com',
        street: 'Av. Oceânica',
        number: '2140',
        complement: 'Bloco B, Apto 1102',
        neighborhood: 'Ondina',
        city: 'Salvador',
        state: 'BA',
        zipCode: '40170-010',
        notes: 'Possui dois cães cadastrados com protocolo preventivo anual.',
      },
      {
        id: 'tut-03',
        name: 'Renata Figueiredo',
        cpf: '741.529.083-55',
        phone: '(71) 99714-6209',
        email: 'renata.figueiredo@uol.com.br',
        street: 'Rua Professor Sabino Silva',
        number: '492',
        complement: null,
        neighborhood: 'Jardim Apipema',
        city: 'Salvador',
        state: 'BA',
        zipCode: '40155-250',
        notes: 'Tutora de felinos indoor. Solicita atendimento em consultório cat-friendly.',
      },
      {
        id: 'tut-04',
        name: 'Marcelo Queiroz',
        cpf: '508.361.942-27',
        phone: '(71) 99182-3344',
        email: 'marcelo.queiroz@empresa.com.br',
        street: 'Alameda dos Umbuzeiros',
        number: '115',
        complement: 'Casa 04',
        neighborhood: 'Caminho das Árvores',
        city: 'Salvador',
        state: 'BA',
        zipCode: '41820-680',
        notes: 'Contato secundário: (71) 3272-4100.',
      },
      {
        id: 'tut-05',
        name: 'Aline Dourado',
        cpf: '825.190.476-63',
        phone: '(71) 99605-9188',
        email: 'aline.dourado@gmail.com',
        street: 'Rua Marquês de Caravelas',
        number: '280',
        complement: 'Apto 302',
        neighborhood: 'Barra',
        city: 'Salvador',
        state: 'BA',
        zipCode: '40140-241',
        notes: 'Acompanhamento dermatológico trimestral.',
      },
    ];

    for (const t of tutors) {
      await client.query(
        `INSERT INTO tutors (
          id, name, cpf, phone, email, address_street, address_number,
          address_complement, address_neighborhood, address_city, address_state,
          address_zip_code, notes
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        ON CONFLICT (id) DO NOTHING`,
        [
          t.id, t.name, t.cpf, t.phone, t.email, t.street, t.number,
          t.complement, t.neighborhood, t.city, t.state, t.zipCode, t.notes,
        ]
      );
    }

    // 5. Animais (Pacientes)
    const animals = [
      {
        id: 'anim-01',
        tutorId: 'tut-01',
        name: 'Bento',
        species: 'Canina',
        breed: 'Golden Retriever',
        sex: 'Macho',
        birthDate: '2021-06-12',
        weightKg: 31.8,
        coatColor: 'Dourado médio',
        isNeutered: true,
        microchip: '982000412985001',
        allergies: 'Sensibilidade alimentar a proteína de frango',
        notes: 'Paciente calmo e colaborativo durante exame físico.',
      },
      {
        id: 'anim-02',
        tutorId: 'tut-02',
        name: 'Amora',
        species: 'Canina',
        breed: 'Spitz Alemão Anão',
        sex: 'Fêmea',
        birthDate: '2023-02-18',
        weightKg: 3.4,
        coatColor: 'Creme',
        isNeutered: true,
        microchip: '982000412985002',
        allergies: 'Nenhuma alergia registrada',
        notes: 'Acompanhamento odontológico preventivo.',
      },
      {
        id: 'anim-03',
        tutorId: 'tut-02',
        name: 'Apolo',
        species: 'Canina',
        breed: 'Bulldog Francês',
        sex: 'Macho',
        birthDate: '2022-04-09',
        weightKg: 13.1,
        coatColor: 'Fulvo com máscara preta',
        isNeutered: true,
        microchip: '982000412985003',
        allergies: 'Sensibilidade a corantes e anti-inflamatórios tópicos com corticoide',
        notes: 'Braquicefálico: monitorar frequência respiratória em dias quentes.',
      },
      {
        id: 'anim-04',
        tutorId: 'tut-03',
        name: 'Malu',
        species: 'Felina',
        breed: 'Siamês',
        sex: 'Fêmea',
        birthDate: '2022-09-22',
        weightKg: 4.0,
        coatColor: 'Seal Point',
        isNeutered: true,
        microchip: '982000412985004',
        allergies: 'Nenhuma alergia registrada',
        notes: 'Felino exclusivamente domiciliado (indoor).',
      },
      {
        id: 'anim-05',
        tutorId: 'tut-04',
        name: 'Toby',
        species: 'Canina',
        breed: 'Border Collie',
        sex: 'Macho',
        birthDate: '2020-11-30',
        weightKg: 19.6,
        coatColor: 'Preto e branco',
        isNeutered: true,
        microchip: '982000412985005',
        allergies: 'Atenção gene MDR1: evitar ivermectina em altas doses',
        notes: 'Praticante de agility; avaliação ortopédica semestral.',
      },
      {
        id: 'anim-06',
        tutorId: 'tut-05',
        name: 'Oliver',
        species: 'Felina',
        breed: 'Sem Raça Definida (SRD)',
        sex: 'Macho',
        birthDate: '2021-08-14',
        weightKg: 5.2,
        coatColor: 'Tigrado laranja',
        isNeutered: true,
        microchip: null,
        allergies: 'Dermatite alérgica à picada de ectoparasitas (DAPE)',
        notes: 'Excelente resposta à terapia hipoalergênica.',
      },
    ];

    for (const a of animals) {
      await client.query(
        `INSERT INTO animals (
          id, tutor_id, name, species, breed, sex, birth_date, weight_kg,
          coat_color, is_neutered, microchip, allergies, notes
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        ON CONFLICT (id) DO NOTHING`,
        [
          a.id, a.tutorId, a.name, a.species, a.breed, a.sex, a.birthDate,
          a.weightKg, a.coatColor, a.isNeutered, a.microchip, a.allergies, a.notes,
        ]
      );
    }

    // 6. Consultas & Agendamentos (dinâmicos em relação à data atual)
    const appointments = [
      {
        id: 'apt-01',
        animalId: 'anim-01',
        tutorId: 'tut-01',
        vetId: 'vet-01',
        date: offsetDate(-7),
        time: '09:00',
        durationMinutes: 45,
        type: 'Rotina',
        status: 'Concluída',
        reason: 'Check-up anual preventivo e solicitação de perfil bioquímico.',
        cost: 220.0,
        paymentId: 'pay-01',
      },
      {
        id: 'apt-02',
        animalId: 'anim-04',
        tutorId: 'tut-03',
        vetId: 'vet-03',
        date: offsetDate(-4),
        time: '10:30',
        durationMinutes: 30,
        type: 'Vacinação',
        status: 'Concluída',
        reason: 'Reforço anual vacina Quádrupla Felina (V4) e Antirrábica.',
        cost: 170.0,
        paymentId: 'pay-02',
      },
      {
        id: 'apt-03',
        animalId: 'anim-05',
        tutorId: 'tut-04',
        vetId: 'vet-02',
        date: offsetDate(-2),
        time: '14:00',
        durationMinutes: 60,
        type: 'Especialista',
        status: 'Concluída',
        reason: 'Avaliação ortopédica de claudicação intermitente em membro pélvico esquerdo.',
        cost: 290.0,
        paymentId: 'pay-03',
      },
      {
        id: 'apt-04',
        animalId: 'anim-06',
        tutorId: 'tut-05',
        vetId: 'vet-03',
        date: offsetDate(0),
        time: '09:30',
        durationMinutes: 45,
        type: 'Retorno',
        status: 'Agendada',
        reason: 'Reavaliação dermatológica após 14 dias de tratamento tópico.',
        cost: 150.0,
        paymentId: null,
      },
      {
        id: 'apt-05',
        animalId: 'anim-02',
        tutorId: 'tut-02',
        vetId: 'vet-01',
        date: offsetDate(0),
        time: '11:00',
        durationMinutes: 30,
        type: 'Rotina',
        status: 'Agendada',
        reason: 'Avaliação clínica geral e atualização do cartão vacinal.',
        cost: 190.0,
        paymentId: null,
      },
      {
        id: 'apt-06',
        animalId: 'anim-03',
        tutorId: 'tut-02',
        vetId: 'vet-02',
        date: offsetDate(0),
        time: '15:30',
        durationMinutes: 45,
        type: 'Especialista',
        status: 'Agendada',
        reason: 'Avaliação pré-anestésica para procedimento odontológico.',
        cost: 240.0,
        paymentId: null,
      },
      {
        id: 'apt-07',
        animalId: 'anim-01',
        tutorId: 'tut-01',
        vetId: 'vet-01',
        date: offsetDate(2),
        time: '10:00',
        durationMinutes: 30,
        type: 'Retorno',
        status: 'Agendada',
        reason: 'Análise dos resultados de hemograma e bioquímica sérica.',
        cost: 0.0,
        paymentId: null,
      },
    ];

    for (const apt of appointments) {
      await client.query(
        `INSERT INTO appointments (
          id, animal_id, tutor_id, vet_id, date, time, duration_minutes,
          type, status, reason, cost, payment_id
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
        ON CONFLICT (id) DO NOTHING`,
        [
          apt.id, apt.animalId, apt.tutorId, apt.vetId, apt.date, apt.time,
          apt.durationMinutes, apt.type, apt.status, apt.reason, apt.cost, apt.paymentId,
        ]
      );
    }

    // 7. Prontuários Clínicos
    const records = [
      {
        id: 'rec-01',
        appointmentId: 'apt-01',
        animalId: 'anim-01',
        vetId: 'vet-01',
        date: `${offsetDate(-7)} 09:20`,
        chiefComplaint: 'Check-up anual preventivo e leve queda de pelos sazonal.',
        anamnesis: 'Tutora relata bom apetite, normodipsia, fezes e urina normais. Sem episódios de êmese ou diarreia nos últimos 6 meses.',
        physicalExam: {
          temperatureC: 38.4,
          weightKg: 31.8,
          heartRateBpm: 92,
          respiratoryRateRpm: 24,
          mucosa: 'Normocoradas',
          hydration: 'Normal',
          notes: 'Auscultação cardiopulmonar sem sopros ou estertores. Linfonodos normais.',
        },
        diagnosis: 'Paciente clinicamente hígido; avaliação preventiva de rotina.',
        proceduresDone: ['Exame físico completo', 'Coleta de sangue (Hemograma + Renal + Hepático)', 'Otoscopia bilateral'],
        clinicalConduct: 'Manter dieta hipoalergênica atual, suplementação com ômega 3 por 30 dias e retorno com resultados laboratoriais.',
      },
      {
        id: 'rec-02',
        appointmentId: 'apt-03',
        animalId: 'anim-05',
        vetId: 'vet-02',
        date: `${offsetDate(-2)} 14:30`,
        chiefComplaint: 'Claudicação leve em membro pélvico esquerdo após treino intenso.',
        anamnesis: 'Tutor observou apoio intermitente após corrida em terreno irregular há 48 horas. Sem trauma direto observado.',
        physicalExam: {
          temperatureC: 38.6,
          weightKg: 19.6,
          heartRateBpm: 104,
          respiratoryRateRpm: 28,
          mucosa: 'Normocoradas',
          hydration: 'Normal',
          notes: 'Teste de gaveta negativo. Sensibilidade discreta à extensão coxofemoral esquerda.',
        },
        diagnosis: 'Distensão muscular leve em musculatura glútea/iliopsoas esquerda.',
        proceduresDone: ['Avaliação ortopédica completa', 'Teste de gaveta e compressão tibial'],
        clinicalConduct: 'Repouso relativo por 10 dias, analgesia com anti-inflamatório não esteroidal por 5 dias e condroprotetor contínuo.',
      },
    ];

    for (const r of records) {
      await client.query(
        `INSERT INTO clinical_records (
          id, appointment_id, animal_id, vet_id, date, chief_complaint, anamnesis,
          physical_exam, diagnosis, procedures_done, clinical_conduct
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10::jsonb,$11)
        ON CONFLICT (id) DO NOTHING`,
        [
          r.id, r.appointmentId, r.animalId, r.vetId, r.date, r.chiefComplaint,
          r.anamnesis, JSON.stringify(r.physicalExam), r.diagnosis,
          JSON.stringify(r.proceduresDone), r.clinicalConduct,
        ]
      );
    }

    // 8. Vacinação
    const vaccinations = [
      {
        id: 'vac-01',
        animalId: 'anim-04',
        vaccineName: 'Quádrupla Felina (V4)',
        batchNumber: 'ZOET-2026-441A',
        manufacturer: 'Zoetis',
        applicationDate: offsetDate(-4),
        nextDoseDate: offsetDate(361),
        vetId: 'vet-03',
        status: 'Aplicada',
        notes: 'Aplicação subcutânea em região interescapular, sem reações adversas.',
      },
      {
        id: 'vac-02',
        animalId: 'anim-01',
        vaccineName: 'Polivalente Canina (V10)',
        batchNumber: 'MSD-2025-892C',
        manufacturer: 'MSD Saúde Animal',
        applicationDate: offsetDate(-350),
        nextDoseDate: offsetDate(15),
        vetId: 'vet-01',
        status: 'Pendente',
        notes: 'Reforço anual programado para os próximos 15 dias.',
      },
      {
        id: 'vac-03',
        animalId: 'anim-02',
        vaccineName: 'Antirrábica Inativada',
        batchNumber: 'BOEH-2025-110B',
        manufacturer: 'Boehringer Ingelheim',
        applicationDate: offsetDate(-380),
        nextDoseDate: offsetDate(-15),
        vetId: 'vet-01',
        status: 'Atrasada',
        notes: 'Reforço vencido — tutor notificado para reagendamento.',
      },
      {
        id: 'vac-04',
        animalId: 'anim-05',
        vaccineName: 'Gripe Canina (Tosse dos Canis)',
        batchNumber: 'ZOET-2026-205K',
        manufacturer: 'Zoetis',
        applicationDate: offsetDate(-60),
        nextDoseDate: offsetDate(305),
        vetId: 'vet-02',
        status: 'Aplicada',
        notes: 'Proteção anual ativa.',
      },
    ];

    for (const v of vaccinations) {
      await client.query(
        `INSERT INTO vaccinations (
          id, animal_id, vaccine_name, batch_number, manufacturer,
          application_date, next_dose_date, vet_id, status, notes
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        ON CONFLICT (id) DO NOTHING`,
        [
          v.id, v.animalId, v.vaccineName, v.batchNumber, v.manufacturer,
          v.applicationDate, v.nextDoseDate, v.vetId, v.status, v.notes,
        ]
      );
    }

    // 9. Prescrições Médicas
    const prescriptions = [
      {
        id: 'presc-01',
        clinicalRecordId: 'rec-02',
        animalId: 'anim-05',
        vetId: 'vet-02',
        date: offsetDate(-2),
        items: [
          {
            id: 'item-01',
            medication: 'Carprofeno 75mg (Comprimido palatável)',
            dosage: '1 comprimido',
            route: 'Oral',
            frequency: 'A cada 24 horas',
            duration: 'Por 5 dias',
            instructions: 'Administrar sempre junto ou logo após a refeição.',
          },
          {
            id: 'item-02',
            medication: 'Condroitina + Glicosamina 500mg',
            dosage: '1 comprimido',
            route: 'Oral',
            frequency: 'A cada 24 horas',
            duration: 'Uso contínuo (30 dias)',
            instructions: 'Suporte articular preventivo.',
          },
        ],
        specialInstructions: 'Manter repouso absoluto de saltos e corridas durante os próximos 10 dias. Em caso de vômito ou diarreia, suspender o anti-inflamatório e contatar a clínica imediatamente.',
      },
      {
        id: 'presc-02',
        clinicalRecordId: 'rec-01',
        animalId: 'anim-01',
        vetId: 'vet-01',
        date: offsetDate(-7),
        items: [
          {
            id: 'item-03',
            medication: 'Ômega 3 Veterinário 1000mg (Cápsulas)',
            dosage: '1 cápsula',
            route: 'Oral',
            frequency: 'A cada 24 horas',
            duration: 'Por 30 dias',
            instructions: 'Oferecer misturado à ração principal.',
          },
        ],
        specialInstructions: 'Retornar em até 10 dias para avaliação dos exames laboratoriais.',
      },
    ];

    for (const p of prescriptions) {
      await client.query(
        `INSERT INTO prescriptions (
          id, clinical_record_id, animal_id, vet_id, date, items, special_instructions
        ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7)
        ON CONFLICT (id) DO NOTHING`,
        [
          p.id, p.clinicalRecordId, p.animalId, p.vetId, p.date,
          JSON.stringify(p.items), p.specialInstructions,
        ]
      );
    }

    // 10. Pagamentos & Financeiro
    const payments = [
      {
        id: 'pay-01',
        receiptNumber: 'VC-2026-0001',
        appointmentId: 'apt-01',
        tutorId: 'tut-01',
        animalId: 'anim-01',
        description: 'Consulta de Rotina + Coleta de Exames Laboratoriais - Bento',
        totalAmount: 220.0,
        discountAmount: 0,
        finalAmount: 220.0,
        method: 'PIX',
        status: 'Pago',
        paidAt: offsetIso(-7, 10),
        createdAt: offsetIso(-7, 10),
      },
      {
        id: 'pay-02',
        receiptNumber: 'VC-2026-0002',
        appointmentId: 'apt-02',
        tutorId: 'tut-03',
        animalId: 'anim-04',
        description: 'Vacinação Quádrupla Felina (V4) + Antirrábica - Malu',
        totalAmount: 180.0,
        discountAmount: 10.0,
        finalAmount: 170.0,
        method: 'Cartão de Crédito',
        status: 'Pago',
        paidAt: offsetIso(-4, 11),
        createdAt: offsetIso(-4, 11),
      },
      {
        id: 'pay-03',
        receiptNumber: 'VC-2026-0003',
        appointmentId: 'apt-03',
        tutorId: 'tut-04',
        animalId: 'anim-05',
        description: 'Consulta Especialista Ortopedia - Toby',
        totalAmount: 290.0,
        discountAmount: 0,
        finalAmount: 290.0,
        method: 'Cartão de Débito',
        status: 'Pago',
        paidAt: offsetIso(-2, 15),
        createdAt: offsetIso(-2, 15),
      },
      {
        id: 'pay-04',
        receiptNumber: 'VC-2026-0004',
        appointmentId: 'apt-05',
        tutorId: 'tut-02',
        animalId: 'anim-02',
        description: 'Consulta Clínica Geral - Amora (A receber no check-out)',
        totalAmount: 190.0,
        discountAmount: 0,
        finalAmount: 190.0,
        method: 'PIX',
        status: 'Pendente',
        paidAt: null,
        createdAt: offsetIso(0, 8),
      },
    ];

    for (const pay of payments) {
      await client.query(
        `INSERT INTO payments (
          id, receipt_number, appointment_id, tutor_id, animal_id, description,
          total_amount, discount_amount, final_amount, method, status, paid_at, created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        ON CONFLICT (id) DO NOTHING`,
        [
          pay.id, pay.receiptNumber, pay.appointmentId, pay.tutorId, pay.animalId,
          pay.description, pay.totalAmount, pay.discountAmount, pay.finalAmount,
          pay.method, pay.status, pay.paidAt, pay.createdAt,
        ]
      );
    }

    // 11. Histórico de Notificações
    const notifications = [
      {
        id: 'not-01',
        tutorId: 'tut-02',
        animalId: 'anim-02',
        type: 'alerta_vacinacao',
        channel: 'whatsapp',
        title: 'Reforço Vacinal Pendente - Amora',
        message: 'Olá Eduardo! A vacina Antirrábica de Amora atingiu a data de reforço. Entre em contato com a VetCare para agendar a aplicação.',
        sentAt: offsetIso(-1, 14),
        status: 'Enviado',
      },
      {
        id: 'not-02',
        tutorId: 'tut-05',
        animalId: 'anim-06',
        type: 'lembrete_consulta',
        channel: 'whatsapp',
        title: 'Lembrete de Retorno Dermatológico - Oliver',
        message: 'Olá Aline! Confirmamos a consulta de retorno de Oliver com a Dra. Patrícia Medeiros hoje às 09:30 na VetCare.',
        sentAt: offsetIso(-1, 16),
        status: 'Enviado',
      },
      {
        id: 'not-03',
        tutorId: 'tut-01',
        animalId: 'anim-01',
        type: 'recibo_pagamento',
        channel: 'email',
        title: 'Comprovante de Pagamento VC-2026-0001',
        message: 'Olá Helena, segue o comprovante oficial referente ao atendimento de Bento no valor de R$ 220,00 via PIX.',
        sentAt: offsetIso(-7, 11),
        status: 'Enviado',
      },
    ];

    for (const n of notifications) {
      await client.query(
        `INSERT INTO notifications (
          id, tutor_id, animal_id, type, channel, title, message, sent_at, status
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        ON CONFLICT (id) DO NOTHING`,
        [n.id, n.tutorId, n.animalId, n.type, n.channel, n.title, n.message, n.sentAt, n.status]
      );
    }
  });

  console.log('[PostgreSQL] Seed executado com sucesso! Base VetCare pronta para operação.');
}

const isMain = process.argv[1] && process.argv[1].endsWith('seed.ts');
if (isMain) {
  const shouldReset = process.argv.includes('--reset');
  seedDatabase(shouldReset)
    .then(() => closePool())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[PostgreSQL] Falha ao executar seed:', err);
      process.exit(1);
    });
}

