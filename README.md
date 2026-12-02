# 🐾 VetCare — Sistema de Gestão para Clínica & Hospital Veterinário

[![React](https://img.shields.io/badge/React-19-2563eb.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20%20LTS-16a34a.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-334155.svg)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-0284c7.svg)](https://www.postgresql.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06b6d4.svg)](https://tailwindcss.com/)
[![Coverage](https://img.shields.io/badge/Requisitos%20Funcionais-100%25%20(17%2F17)-059669.svg)](#matriz-de-requisitos-funcionais-100-implementados)

O **VetCare** é uma plataforma web full-stack de gestão clínica, hospitalar e financeira para clínicas veterinárias, construída em **arquitetura Monorepo** com **Frontend SPA (React 19 + TypeScript + Tailwind CSS v4)**, **Backend API RESTful em camadas limpas (Node.js + Express + TypeScript + Zod)** e banco de dados relacional **PostgreSQL 16**.

A versão final entrega **100% dos 17 Requisitos Funcionais** especificados, com autenticação criptografada real (**JWT + Bcrypt**), controle de acesso baseado em papéis (**RBAC**), transações **ACID**, tolerância a falhas de ponta a ponta e interface totalmente responsiva (desktop, tablet e smartphone) com suporte a acessibilidade (**Modo Leitura Fácil**).

---

## 📋 Índice

1. [Matriz de Requisitos Funcionais (100% Implementados)](#matriz-de-requisitos-funcionais-100-implementados)
2. [Arquitetura do Projeto (Monorepo)](#arquitetura-do-projeto-monorepo)
3. [Banco de Dados PostgreSQL 16](#banco-de-dados-postgresql-16)
4. [Pré-requisitos](#pré-requisitos)
5. [Guia Completo de Instalação e Execução (Passo a Passo)](#guia-completo-de-instalação-e-execução-passo-a-passo)
   - [Opção A: Rodando com Docker Compose (Recomendado)](#opção-a-rodando-com-docker-compose-recomendado)
   - [Opção B: Rodando com PostgreSQL Instalado Localmente](#opção-b-rodando-com-postgresql-instalado-localmente)
6. [Credenciais Iniciais (Seed do Banco de Dados)](#credenciais-iniciais-seed-do-banco-de-dados)
7. [Scripts Disponíveis no Monorepo](#scripts-disponíveis-no-monorepo)
8. [Documentação da API RESTful](#documentação-da-api-restful)
9. [Segurança, Tolerância a Falhas e Boas Práticas](#segurança-tolerância-a-falhas-e-boas-práticas)
10. [Registros de Decisão Arquitetural (ADRs) e Documentação](#registros-de-decisão-arquitetural-adrs-e-documentação)
11. [Solução de Problemas (Troubleshooting)](#solução-de-problemas-troubleshooting)

---

## ✅ Matriz de Requisitos Funcionais (100% Implementados)

| Código | Requisito Funcional | Descrição da Implementação | Perfis Autorizados | Status |
| :---: | :--- | :--- | :--- | :---: |
| **REQ 01** | **Gestão de Usuários** | Cadastro, edição, ativação/inativação e exclusão de contas com criptografia de senha via `bcryptjs`. | `admin` | ✅ Concluído |
| **REQ 02** | **Autenticação & RBAC** | Login seguro via JWT (`Bearer Token`), proteção de rotas no backend e restrição dinâmica de interface. | Todos | ✅ Concluído |
| **REQ 03** | **Recuperação de Senha** | Fluxo real em 3 etapas com emissão de código único de 6 dígitos salvo com hash e TTL de 15 min no PostgreSQL. | Público | ✅ Concluído |
| **REQ 04** | **Manter Tutores** | CRUD completo de tutores (CPF único, telefone, endereço e notas) com bloqueio de exclusão se houver pets vinculados. | `admin`, `recepcionista`, `veterinario` | ✅ Concluído |
| **REQ 05** | **Manter Animais (Pacientes)** | CRUD completo vinculado ao tutor, com espécie, raça, idade calculada, peso, castração, microchip e alergias. | `admin`, `recepcionista`, `veterinario` | ✅ Concluído |
| **REQ 06** | **Manter Veterinários** | Gestão do corpo clínico com CRMV único, especialidades, contatos e horários de atendimento. | Leitura: Todos · Escrita: `admin` | ✅ Concluído |
| **REQ 07** | **Agendar Consultas** | Agendamento associando tutor, paciente, veterinário, data/hora e tipo com detecção de conflito de horário (`409`). | Todos | ✅ Concluído |
| **REQ 08** | **Cancelar com Justificativa** | Cancelamento controlado exigindo justificativa formal (mín. 5 caracteres) preservada no histórico. | Todos | ✅ Concluído |
| **REQ 09** | **Visualizar e Filtrar Agenda** | Grade de agenda em modos **Dia**, **Semana** e **Todos**, filtrável por veterinário, status e busca textual. | Todos | ✅ Concluído |
| **REQ 10** | **Atendimento Clínico** | Consultório com fila de espera, anamnese, exame físico, diagnóstico, conduta, vacina e prescrição em **transação ACID**. | `admin`, `veterinario` | ✅ Concluído |
| **REQ 11** | **Prontuário Eletrônico** | Dossiê clínico completo com linha do tempo filtrável (atendimentos, vacinas e receitas) e modo de impressão. | Todos | ✅ Concluído |
| **REQ 12** | **Controle de Vacinação** | Registro de doses, lotes, fabricantes e cálculo automático de status (*Em dia*, *Vence em breve*, *Atrasada*). | Leitura: Todos · Escrita: `admin`, `veterinario` | ✅ Concluído |
| **REQ 13** | **Prescrições & Receituário** | Emissão de receitas com múltiplos medicamentos, posologia, via de administração e impressão oficial com CRMV. | `admin`, `veterinario` | ✅ Concluído |
| **REQ 14** | **Pagamentos & Recibos** | Registro de pagamentos (PIX, Cartões, Dinheiro, Boleto), descontos e emissão de recibo oficial sequencial (`VC-YYYY-XXXX`). | `admin`, `recepcionista` | ✅ Concluído |
| **REQ 15** | **Dashboard Financeiro** | Indicadores de total recebido, valores a receber, ticket médio e distribuição percentual por forma de pagamento. | `admin`, `recepcionista` | ✅ Concluído |
| **REQ 16** | **Notificações ao Tutor** | Central de comunicação (WhatsApp Web e E-mail) com templates dinâmicos, prévia ao vivo e histórico salvo em banco. | Todos | ✅ Concluído |
| **REQ 17** | **Relatórios Gerenciais** | Relatórios de atendimentos, censo de pacientes, produtividade por veterinário e financeiro com exportação **CSV** e impressão. | `admin` | ✅ Concluído |

---

## 🏛️ Arquitetura do Projeto (Monorepo)

O repositório utiliza **NPM Workspaces**, mantendo isolamento claro entre cliente, servidor, banco de dados e documentação:

```text
VetCare_Eng_Software1/
├── backend/                              # API RESTful (Node.js + Express + TypeScript + PostgreSQL)
│   ├── src/
│   │   ├── config/                       # Carregamento e validação de variáveis de ambiente (.env)
│   │   ├── database/
│   │   │   ├── pool.ts                   # Pool PostgreSQL, transações ACID, retry e health check
│   │   │   ├── schema.ts                 # DDL relacional completo (12 tabelas + 13 índices)
│   │   │   ├── migrate.ts                # Executor idempotente de migrações SQL
│   │   │   └── seed.ts                   # Carga inicial de produção (com hashes bcrypt)
│   │   ├── errors/
│   │   │   └── AppError.ts               # Exceção tipada de domínio HTTP
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.ts        # Verificação JWT (authenticate) e RBAC (authorize)
│   │   │   ├── errorHandler.ts           # Tradução global de erros Zod, AppError e PostgreSQL
│   │   │   └── requestLogger.ts          # Log estruturado das requisições
│   │   ├── repositories/                 # Acesso SQL parametrizado por domínio (pg)
│   │   ├── services/                     # Regras de negócio e validação Zod
│   │   ├── controllers/                  # Controladores HTTP desacoplados
│   │   ├── routes/                       # Roteamento modular sob /api
│   │   ├── types/                        # Interfaces TypeScript do domínio
│   │   ├── app.ts                        # Instância Express (helmet, cors, json, routes)
│   │   └── server.ts                     # Bootstrap com espera ao DB e graceful shutdown
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                             # SPA Responsiva (React 19 + TypeScript + Vite + Tailwind v4)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ErrorBoundary.tsx         # Proteção contra falhas de renderização
│   │   │   ├── FeedbackProvider.tsx      # Sistema global de Toasts e Modal de Confirmação
│   │   │   ├── Navbar.tsx                # Barra superior com status ao vivo do PostgreSQL
│   │   │   ├── Sidebar.tsx               # Navegação lateral filtrada por papel RBAC
│   │   │   ├── BottomNav.tsx             # Navegação mobile nativa (smartphones)
│   │   │   ├── MobileMenuDrawer.tsx      # Gaveta mobile com acessibilidade
│   │   │   └── PasswordResetModal.tsx    # Recuperação real de senha (REQ 03)
│   │   ├── services/
│   │   │   └── api.ts                    # Cliente HTTP com JWT, timeout (15s) e retry
│   │   ├── views/                        # 14 telas completas (Login + 13 módulos operacionais)
│   │   ├── types/                        # Contratos TypeScript sincronizados com a API
│   │   ├── utils/                        # Formatadores de moeda, CPF, telefone, idade e CSV
│   │   ├── App.tsx                       # Orquestração de sessão, estado e sincronização
│   │   ├── main.tsx                      # Entrypoint envolto em ErrorBoundary + FeedbackProvider
│   │   └── index.css                     # Design System Tailwind v4 + print + acessibilidade
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
├── docs/                                 # Documentação de Engenharia de Software
│   ├── adr/                              # ADRs 001 a 006
│   ├── RELATORIO_FINAL.md                # Relatório técnico completo (100% dos requisitos)
│   ├── RELATORIO_SPRINT_1.md             # Histórico da Sprint 1
│   └── SLIDES_APRESENTACAO.md            # Roteiro de apresentação
│
├── docker-compose.yml                    # Orquestração do PostgreSQL 16 Alpine com healthcheck
├── .env.example                          # Modelo global de variáveis de ambiente
├── .editorconfig                         # Padronização de estilo de código
├── package.json                          # Orquestrador raiz dos workspaces
└── README.md
```

---

## 🗄️ Banco de Dados PostgreSQL 16

O schema relacional em [`backend/src/database/schema.ts`](backend/src/database/schema.ts) cria automaticamente **12 tabelas** e **13 índices** com chaves estrangeiras e restrições de integridade:

- **`clinic_config`**: Dados institucionais da clínica e responsável técnica (CRMV).
- **`users`**: Contas de acesso com `email UNIQUE`, `password_hash` (`bcrypt`), `role` e flag `active`.
- **`password_reset_tokens`**: Tokens temporários (15 minutos, uso único, armazenados com hash) vinculados a `users`.
- **`veterinarians`**: Corpo clínico com `crmv UNIQUE`, especialidade e escala.
- **`tutors`**: Clientes com `cpf UNIQUE` e endereço estruturado.
- **`animals`**: Pacientes vinculados a `tutors` (`ON DELETE RESTRICT`), peso, espécie, microchip e alergias.
- **`appointments`**: Agenda com chaves estrangeiras para `animals`, `tutors` e `veterinarians`, status e justificativa de cancelamento.
- **`clinical_records`**: Prontuários eletrônicos com `physical_exam`, `procedures_done` e `attachments` em `JSONB`.
- **`vaccinations`**: Histórico vacinal com lote, fabricante e data de reforço.
- **`prescriptions`**: Receituário veterinário com lista estruturada de medicamentos (`JSONB`).
- **`payments`**: Livro caixa com `receipt_number UNIQUE`, valores brutos/descontos/líquidos e método de pagamento.
- **`notifications`**: Log persistente de comunicações enviadas aos tutores.

---

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado na máquina:

- **Node.js** `v18.x` ou superior *(recomendado `v20 LTS`)*
- **npm** `v9.x` ou superior
- **Docker** e **Docker Compose** *(recomendado para subir o PostgreSQL em segundos)* **OU** **PostgreSQL 14+** instalado localmente na máquina.

Verifique as versões no terminal:
```bash
node -v
npm -v
docker -v   # caso utilize Docker
```

---

## 🚀 Guia Completo de Instalação e Execução (Passo a Passo)

### Passo 1: Clonar o repositório e entrar na pasta do projeto

```bash
git clone https://github.com/deivisnan-bispo/VetCare_Eng_Software.git
cd VetCare_Eng_Software/VetCare_Eng_Software1
```

### Passo 2: Instalar as dependências do Monorepo (Frontend + Backend)

Execute na raiz do projeto (`VetCare_Eng_Software1/`):

```bash
npm install --legacy-peer-deps
```

### Passo 3: Configurar as variáveis de ambiente

Copie os arquivos de exemplo `.env.example` para `.env`:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

> **Atenção às portas padrão configuradas:**
> - **Frontend (Vite):** `http://localhost:3000`
> - **Backend (Express API):** `http://localhost:3001/api`
> - **PostgreSQL (Docker):** porta `5434` no host mapeada para `5432` no container (evita conflitos com PostgreSQL local na porta `5432`).

---

### Passo 4: Subir o Banco de Dados PostgreSQL

Escolha **uma** das duas opções abaixo conforme o seu ambiente:

#### Opção A: Rodando com Docker Compose (Recomendado)

1. Inicie o container do PostgreSQL 16 em segundo plano:
   ```bash
   npm run db:up
   ```
2. Aguarde ~5 segundos e verifique se o container está saudável (`healthy`):
   ```bash
   docker ps --filter "name=vetcare_postgres"
   ```
3. Crie todas as tabelas, índices e popule a base inicial (migração + seed):
   ```bash
   npm run db:setup
   ```

#### Opção B: Rodando com PostgreSQL Instalado Localmente

Caso prefira usar o PostgreSQL instalado diretamente no seu sistema operacional (sem Docker):

1. Crie o usuário e o banco de dados no seu PostgreSQL local:
   ```bash
   sudo -u postgres psql -c "CREATE USER vetcare WITH PASSWORD 'vetcare_secure_2026';"
   sudo -u postgres psql -c "CREATE DATABASE vetcare_db OWNER vetcare;"
   ```
2. Edite o arquivo `backend/.env` ajustando a porta de `5434` para `5432` (ou a porta onde o seu PostgreSQL local escuta):
   ```env
   DATABASE_URL=postgresql://vetcare:vetcare_secure_2026@localhost:5432/vetcare_db
   ```
3. Execute as migrações e o seed no banco:
   ```bash
   npm run db:setup
   ```

---

### Passo 5: Iniciar o Sistema (Backend + Frontend)

Com o PostgreSQL rodando e populado, inicie toda a aplicação simultaneamente com um único comando:

```bash
npm run dev:all
```

Você verá no terminal:
- **`[API]`**: `VetCare API RESTful v2.0 rodando com PostgreSQL!` em `http://localhost:3001/api`
- **`[WEB]`**: Vite dev server ativo em `http://localhost:3000`

Acesse no navegador: **[http://localhost:3000](http://localhost:3000)**

> Para validar a saúde da API e do PostgreSQL diretamente: **[http://localhost:3001/api/health](http://localhost:3001/api/health)**

---

## 🔑 Credenciais Iniciais (Seed do Banco de Dados)

Ao rodar `npm run db:setup` (ou `npm run db:seed`), o banco PostgreSQL é populado com usuários reais (senhas salvas como hash `bcrypt`), veterinários, tutores, pacientes, agenda, prontuários, vacinas, receitas, pagamentos e histórico de notificações.

Utilize uma das contas abaixo na tela de login para explorar cada perfil RBAC:

| Perfil (RBAC) | Profissional | E-mail de Acesso | Senha Inicial | Permissões Principais |
| :--- | :--- | :--- | :--- | :--- |
| **Administrador** | Ricardo Nogueira | `ricardo.nogueira@vetcareclinic.com.br` | `Admin@2026` | Acesso integral: usuários, relatórios gerenciais, financeiro, corpo clínico e atendimento. |
| **Veterinária** | Dra. Camila Vasconcelos *(CRMV-BA 19450)* | `camila.vasconcelos@vetcareclinic.com.br` | `Vet@2026` | Consultório/atendimento, prontuários, vacinação, prescrições, agenda, tutores e animais. |
| **Veterinário** | Dr. Henrique Bastos *(CRMV-BA 20812)* | `henrique.bastos@vetcareclinic.com.br` | `Vet@2026` | Consultório/atendimento, prontuários, vacinação, prescrições, agenda, tutores e animais. |
| **Recepcionista** | Beatriz Santana | `beatriz.santana@vetcareclinic.com.br` | `Recep@2026` | Recepção, tutores, pacientes, agendamentos, cancelamentos, caixa financeiro e notificações. |

> **Como resetar o banco para o estado limpo do seed a qualquer momento:**
> ```bash
> npm run db:seed --workspace=backend -- --reset
> ```

---

## ⚙️ Scripts Disponíveis no Monorepo

Execute todos os comandos a partir da raiz (`VetCare_Eng_Software1/`):

| Comando | Descrição |
| :--- | :--- |
| `npm run db:up` | Sobe o container PostgreSQL 16 via Docker Compose. |
| `npm run db:down` | Para e remove o container PostgreSQL (mantém os dados no volume). |
| `npm run db:logs` | Acompanha os logs do PostgreSQL em tempo real. |
| `npm run db:migrate` | Executa o DDL criando todas as tabelas e índices no PostgreSQL. |
| `npm run db:seed` | Popula o banco com os dados iniciais (idempotente). |
| `npm run db:setup` | Executa `db:migrate` + `db:seed` em sequência. |
| `npm run dev:all` | Inicia Backend (porta `3001`) e Frontend (porta `3000`) em paralelo. |
| `npm run dev:backend` | Inicia apenas a API RESTful em modo watch (`tsx watch`). |
| `npm run dev:frontend` | Inicia apenas o Frontend React/Vite. |
| `npm run lint` | Executa checagem estrita de tipos TypeScript (`tsc --noEmit`) em todo o monorepo. |
| `npm run build` | Gera os artefatos otimizados de produção de `frontend` e `backend`. |
| `npm run start:backend` | Executa a versão compilada de produção do backend (`backend/dist/server.js`). |

---

## 🌐 Documentação da API RESTful

Base URL padrão: `http://localhost:3001/api`  
Todas as rotas protegidas exigem o header `Authorization: Bearer <token_jwt>`.

### Infraestrutura & Clínica
| Método | Endpoint | Auth | Descrição |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/health` | Pública | Status da API e conectividade/latência ao vivo do PostgreSQL. |
| `GET` | `/api/clinic/config` | Pública | Dados institucionais da clínica e responsável técnica. |

### Autenticação & Usuários (REQ 01, REQ 02, REQ 03)
| Método | Endpoint | Auth / Perfil | Descrição |
| :---: | :--- | :---: | :--- |
| `POST` | `/api/auth/login` | Pública | Autentica e-mail + senha (`bcrypt`) e retorna JWT + usuário. |
| `GET` | `/api/auth/me` | Autenticado | Valida sessão ativa e retorna dados do usuário logado. |
| `POST` | `/api/auth/forgot-password` | Pública | Gera código único de 6 dígitos (TTL 15 min) salvo em banco. |
| `POST` | `/api/auth/reset-password` | Pública | Valida código e atualiza hash da senha no PostgreSQL. |
| `GET/POST/PUT/DELETE` | `/api/users` | `admin` | Gestão completa de usuários do sistema. |

### Cadastros Base (REQ 04, REQ 05, REQ 06)
| Método | Endpoint | Auth / Perfil | Descrição |
| :---: | :--- | :---: | :--- |
| `GET/POST/PUT/DELETE` | `/api/tutors` | Autenticado (DELETE: `admin`, `recepcionista`) | CRUD de tutores com busca (`?search=`) e trava de integridade. |
| `GET/POST/PUT/DELETE` | `/api/animals` | Autenticado (DELETE: `admin`, `recepcionista`) | CRUD de pacientes com filtros (`?tutorId=`, `?search=`). |
| `GET/POST/PUT/DELETE` | `/api/vets` | GET: Todos · Escrita: `admin` | CRUD do corpo clínico com CRMV único. |

### Agenda & Consultas (REQ 07, REQ 08, REQ 09)
| Método | Endpoint | Auth / Perfil | Descrição |
| :---: | :--- | :---: | :--- |
| `GET/POST/PUT/DELETE` | `/api/appointments` | Autenticado | Gestão de agenda com filtros (`?date=`, `?vetId=`, `?status=`) e prevenção de conflito. |
| `POST` | `/api/appointments/:id/cancel` | Autenticado | Cancela consulta exigindo `{ "reason": "..." }` (mín. 5 caracteres). |

### Clínica, Prontuário, Vacinas e Prescrições (REQ 10, REQ 11, REQ 12, REQ 13)
| Método | Endpoint | Auth / Perfil | Descrição |
| :---: | :--- | :---: | :--- |
| `GET/POST` | `/api/clinical/records` | GET: Todos · POST: `admin`, `veterinario` | Consulta e gravação de prontuários eletrônicos. |
| `POST` | `/api/clinical/finalize-attendance` | `admin`, `veterinario` | **Transação ACID**: salva prontuário, vacina, receita, peso e encerra consulta. |
| `GET/POST/PUT/DELETE` | `/api/clinical/vaccinations` | GET: Todos · Escrita: `admin`, `veterinario` | Controle vacinal completo. |
| `GET/POST/DELETE` | `/api/clinical/prescriptions` | GET: Todos · Escrita: `admin`, `veterinario` | Emissão e listagem de prescrições médicas. |

### Financeiro, Notificações e Relatórios (REQ 14, REQ 15, REQ 16, REQ 17)
| Método | Endpoint | Auth / Perfil | Descrição |
| :---: | :--- | :---: | :--- |
| `GET/POST/PUT` | `/api/clinic/payments` | `admin`, `recepcionista` | Registro de pagamentos e geração sequencial de recibos. |
| `GET/POST` | `/api/clinic/notifications` | Autenticado | Histórico e envio de notificações aos tutores. |
| `GET` | `/api/clinic/reports/summary` | `admin` | Agregações SQL em tempo real (KPIs, espécies, métodos, médicos). |

---

## 🛡️ Segurança, Tolerância a Falhas e Boas Práticas

- **Proteção HTTP & SQL:** Headers seguros via `helmet`, CORS configurado por origem, validação estrita de entrada com **Zod** e consultas 100% parametrizadas (`pg`).
- **Tolerância a Falhas no Servidor:** Pool PostgreSQL com retry automático no boot (`waitForDatabase`), tradução semântica de erros de integridade (`23505`, `23503`, `23514`) e encerramento ordenado (`SIGTERM`/`SIGINT`).
- **Resiliência no Cliente:** `ErrorBoundary` contra quebras de renderização, cliente HTTP com timeout de 15s e retry em falhas transitórias, `Promise.allSettled` na carga de dados, detecção automática de sessão expirada (`401`) e indicador ao vivo de status do banco de dados na barra superior.
- **UI/UX & Acessibilidade:** Layout responsivo livre de quebras e overflow horizontal em smartphones, tablets e desktops, modais adaptativos (*Bottom Sheet* no mobile), feedback por Toasts (sem `alert()`/`confirm()`), folhas de estilo para impressão (`@media print`) e **Modo Leitura Fácil (A+)**.

---

## 📐 Registros de Decisão Arquitetural (ADRs) e Documentação

- [**Relatório Técnico Final (100% dos Requisitos)**](docs/RELATORIO_FINAL.md)
- [**ADR 001**](docs/adr/ADR-001-frontend-react-typescript.md): Adoção do React 19 com TypeScript e Vite.
- [**ADR 002**](docs/adr/ADR-002-tailwind-design-system-acessibilidade.md): Design System Responsivo com Tailwind CSS v4 e Modo Leitura Fácil.
- [**ADR 003**](docs/adr/ADR-003-camada-de-servicos-e-persistencia.md): Persistência provisória da Sprint 1 *(Substituída pela ADR 005)*.
- [**ADR 004**](docs/adr/ADR-004-migracao-arquitetura-monorepo.md): Arquitetura Monorepo com NPM Workspaces (`frontend` + `backend`).
- [**ADR 005**](docs/adr/ADR-005-persistencia-postgresql-e-autenticacao-jwt.md): Persistência Relacional com PostgreSQL 16, Transações ACID e Autenticação JWT/Bcrypt.
- [**ADR 006**](docs/adr/ADR-006-tolerancia-a-falhas-e-ux-resiliente.md): Arquitetura Tolerante a Falhas, Validação Zod e Padrões de UX Resiliente.

---

## 🔧 Solução de Problemas (Troubleshooting)

1. **`Error: ENOENT: Could not read package.json`**
   - Certifique-se de estar dentro da pasta `VetCare_Eng_Software1` antes de rodar comandos `npm`.
2. **Erro de conexão com o PostgreSQL (`ECONNREFUSED`)**
   - Verifique se o container está ativo com `docker ps` ou execute `npm run db:up`.
   - Caso use PostgreSQL nativo na porta `5432`, confirme que `DATABASE_URL` em `backend/.env` aponta para a porta `5432`.
3. **Porta `5434` já em uso no Docker**
   - Altere `POSTGRES_PORT=5435` no `.env` raiz e ajuste a porta em `DATABASE_URL` no `backend/.env`, depois rode `npm run db:up`.
4. **Resetar todos os dados do banco para o seed original**
   - Execute `npm run db:seed --workspace=backend -- --reset`.
5. **Erro de CORS no navegador**
   - Verifique se `CORS_ORIGIN` em `backend/.env` corresponde exatamente à URL do frontend (padrão `http://localhost:3000`).
