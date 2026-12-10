export const SCHEMA_SQL = `
-- ============================================================================
-- VetCare - Schema Relacional PostgreSQL (100% dos Requisitos Funcionais)
-- ============================================================================

CREATE TABLE IF NOT EXISTS clinic_config (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  clinic_name VARCHAR(200) NOT NULL,
  cnpj VARCHAR(30) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(160) NOT NULL,
  address TEXT NOT NULL,
  technical_responsible_name VARCHAR(160) NOT NULL,
  technical_responsible_crmv VARCHAR(60) NOT NULL,
  technical_responsible_email VARCHAR(160) NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(32) NOT NULL CHECK (role IN ('admin', 'recepcionista', 'veterinario')),
  avatar_url TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  phone VARCHAR(40),
  crmv VARCHAR(60),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS veterinarians (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(160) NOT NULL,
  crmv VARCHAR(60) NOT NULL UNIQUE,
  specialty VARCHAR(200) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(160) NOT NULL,
  working_hours VARCHAR(220) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tutors (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  cpf VARCHAR(20) NOT NULL UNIQUE,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(160) NOT NULL,
  address_street VARCHAR(200) NOT NULL DEFAULT '',
  address_number VARCHAR(30) NOT NULL DEFAULT '',
  address_complement VARCHAR(120),
  address_neighborhood VARCHAR(120) NOT NULL DEFAULT '',
  address_city VARCHAR(120) NOT NULL DEFAULT 'Salvador',
  address_state VARCHAR(10) NOT NULL DEFAULT 'BA',
  address_zip_code VARCHAR(20) NOT NULL DEFAULT '',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS animals (
  id VARCHAR(64) PRIMARY KEY,
  tutor_id VARCHAR(64) NOT NULL REFERENCES tutors(id) ON DELETE RESTRICT,
  name VARCHAR(120) NOT NULL,
  species VARCHAR(40) NOT NULL CHECK (species IN ('Canina', 'Felina', 'Equina', 'Aves', 'Silvestre', 'Outros')),
  breed VARCHAR(120) NOT NULL DEFAULT 'SRD',
  sex VARCHAR(16) NOT NULL CHECK (sex IN ('Macho', 'Fêmea')),
  birth_date VARCHAR(10) NOT NULL,
  weight_kg NUMERIC(7, 2) NOT NULL DEFAULT 0,
  coat_color VARCHAR(100) NOT NULL DEFAULT '',
  is_neutered BOOLEAN NOT NULL DEFAULT FALSE,
  microchip VARCHAR(80),
  allergies TEXT,
  notes TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appointments (
  id VARCHAR(64) PRIMARY KEY,
  animal_id VARCHAR(64) NOT NULL REFERENCES animals(id) ON DELETE RESTRICT,
  tutor_id VARCHAR(64) NOT NULL REFERENCES tutors(id) ON DELETE RESTRICT,
  vet_id VARCHAR(64) NOT NULL REFERENCES veterinarians(id) ON DELETE RESTRICT,
  date VARCHAR(10) NOT NULL,
  time VARCHAR(5) NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  type VARCHAR(40) NOT NULL CHECK (type IN ('Rotina', 'Emergência', 'Retorno', 'Especialista', 'Cirurgia', 'Vacinação')),
  status VARCHAR(32) NOT NULL CHECK (status IN ('Agendada', 'Em Atendimento', 'Concluída', 'Cancelada')),
  reason TEXT NOT NULL DEFAULT '',
  cancellation_reason TEXT,
  cost NUMERIC(10, 2) NOT NULL DEFAULT 0,
  payment_id VARCHAR(64),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinical_records (
  id VARCHAR(64) PRIMARY KEY,
  appointment_id VARCHAR(64) REFERENCES appointments(id) ON DELETE SET NULL,
  animal_id VARCHAR(64) NOT NULL REFERENCES animals(id) ON DELETE RESTRICT,
  vet_id VARCHAR(64) NOT NULL REFERENCES veterinarians(id) ON DELETE RESTRICT,
  date VARCHAR(25) NOT NULL,
  chief_complaint TEXT NOT NULL,
  anamnesis TEXT NOT NULL DEFAULT '',
  physical_exam JSONB NOT NULL DEFAULT '{}'::jsonb,
  diagnosis TEXT NOT NULL,
  procedures_done JSONB NOT NULL DEFAULT '[]'::jsonb,
  clinical_conduct TEXT NOT NULL DEFAULT '',
  attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vaccinations (
  id VARCHAR(64) PRIMARY KEY,
  animal_id VARCHAR(64) NOT NULL REFERENCES animals(id) ON DELETE RESTRICT,
  vaccine_name VARCHAR(160) NOT NULL,
  batch_number VARCHAR(80) NOT NULL,
  manufacturer VARCHAR(120),
  application_date VARCHAR(10) NOT NULL,
  next_dose_date VARCHAR(10) NOT NULL,
  vet_id VARCHAR(64) NOT NULL REFERENCES veterinarians(id) ON DELETE RESTRICT,
  status VARCHAR(32) NOT NULL CHECK (status IN ('Aplicada', 'Pendente', 'Atrasada')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id VARCHAR(64) PRIMARY KEY,
  clinical_record_id VARCHAR(64) REFERENCES clinical_records(id) ON DELETE SET NULL,
  animal_id VARCHAR(64) NOT NULL REFERENCES animals(id) ON DELETE RESTRICT,
  vet_id VARCHAR(64) NOT NULL REFERENCES veterinarians(id) ON DELETE RESTRICT,
  date VARCHAR(25) NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  special_instructions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id VARCHAR(64) PRIMARY KEY,
  receipt_number VARCHAR(40) NOT NULL UNIQUE,
  appointment_id VARCHAR(64) REFERENCES appointments(id) ON DELETE SET NULL,
  tutor_id VARCHAR(64) NOT NULL REFERENCES tutors(id) ON DELETE RESTRICT,
  animal_id VARCHAR(64) REFERENCES animals(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  total_amount NUMERIC(10, 2) NOT NULL,
  discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  final_amount NUMERIC(10, 2) NOT NULL,
  method VARCHAR(40) NOT NULL CHECK (method IN ('PIX', 'Cartão de Crédito', 'Cartão de Débito', 'Dinheiro', 'Boleto')),
  status VARCHAR(24) NOT NULL CHECK (status IN ('Pago', 'Pendente', 'Cancelado')),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(64) PRIMARY KEY,
  tutor_id VARCHAR(64) NOT NULL REFERENCES tutors(id) ON DELETE RESTRICT,
  animal_id VARCHAR(64) REFERENCES animals(id) ON DELETE SET NULL,
  type VARCHAR(48) NOT NULL CHECK (type IN ('lembrete_consulta', 'alerta_vacinacao', 'confirmacao_agendamento', 'recibo_pagamento')),
  channel VARCHAR(24) NOT NULL CHECK (channel IN ('whatsapp', 'email')),
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status VARCHAR(24) NOT NULL CHECK (status IN ('Enviado', 'Pendente', 'Falha'))
);

-- Índices para alta performance nas consultas operacionais e relatórios
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_animals_tutor_id ON animals(tutor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date_vet ON appointments(date, vet_id);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_animal ON appointments(animal_id);
CREATE INDEX IF NOT EXISTS idx_clinical_records_animal ON clinical_records(animal_id);
CREATE INDEX IF NOT EXISTS idx_vaccinations_animal ON vaccinations(animal_id);
CREATE INDEX IF NOT EXISTS idx_vaccinations_status ON vaccinations(status);
CREATE INDEX IF NOT EXISTS idx_prescriptions_animal ON prescriptions(animal_id);
CREATE INDEX IF NOT EXISTS idx_payments_tutor ON payments(tutor_id);
CREATE INDEX IF NOT EXISTS idx_payments_status_date ON payments(status, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_tutor ON notifications(tutor_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens(user_id);
`;

