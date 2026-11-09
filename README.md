# 🐾 VetCare - Sistema de Gestão para Clínica Veterinária (Monorepo)

[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-lightgrey.svg)](https://expressjs.com/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-v4-38bdf8.svg)](https://tailwindcss.com/)
[![Architecture](https://img.shields.io/badge/Architecture-Monorepo%20Clean%20Arch-orange.svg)](#arquitetura-do-monorepo)

O **VetCare** é um sistema completo de gestão médico-veterinária e administrativa desenvolvido na disciplina de Engenharia de Software. O projeto está estruturado em uma **arquitetura monorepo profissional**, separando rigorosamente a camada de apresentação (*Frontend SPA*) e a camada de serviços e regras de negócio (*Backend API RESTful*).

---

## 🏛️ Arquitetura do Monorepo

O repositório é gerenciado através do padrão **NPM Workspaces**, composto por duas aplicações desacopladas:

```text
VetCare_Eng_Software1/
├── backend/                       # API RESTful (Express + TypeScript + Clean Layers)
│   ├── src/
│   │   ├── config/                # Variáveis de ambiente e configuração de portas/CORS
│   │   ├── controllers/           # Camada de controle e tratamento de requisições HTTP
│   │   ├── services/              # Camada de regras de negócio (validações, REQs)
│   │   ├── repositories/          # Abstração de acesso a dados e seed de clínica
│   │   ├── middlewares/           # Logger, tratamento global de erros e CORS
│   │   ├── routes/                # Rotas modulares (/api/tutors, /api/animals, etc.)
│   │   ├── types/                 # Modelos e contratos estritos do domínio
│   │   ├── app.ts                 # Configuração do express e middlewares globais
│   │   └── server.ts              # Inicialização do servidor com graceful shutdown
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                      # Interface Reativa (React 19 + TypeScript + Vite + Tailwind v4)
│   ├── src/
│   │   ├── components/            # Componentes reutilizáveis (Navbar, Sidebar, Modais)
│   │   ├── services/              # Cliente HTTP (ApiService) e persistência
│   │   ├── views/                 # Telas do sistema (Agenda, Tutores, Animais, etc.)
│   │   ├── types/                 # Interfaces do domínio
│   │   ├── utils/                 # Formatadores de CPF, moeda e telefone
│   │   ├── App.tsx                # Roteamento e orquestração da interface
│   │   └── index.css              # Estilos utilitários Tailwind CSS v4
│   ├── package.json
│   └── vite.config.ts
│
├── docs/                          # Documentação técnica e Engenharia de Software
│   ├── adr/                       # Architecture Decision Records (ADRs 001 a 004)
│   ├── RELATORIO_SPRINT_1.md      # Relatório completo para entrega em PDF
│   └── SLIDES_APRESENTACAO.md     # Roteiro pronto para slides (PowerPoint)
│
├── .editorconfig                  # Padrões consistentes de codificação
├── package.json                   # Orquestrador raiz dos workspaces
└── README.md
```

---

## 🚀 Entregáveis da Sprint 1 (~30% dos Requisitos Funcionais)

| Código | Requisito | Camada Backend | Camada Frontend |
| :---: | :--- | :--- | :--- |
| **REQ 02** | **Autenticação RBAC** | `POST /api/auth/login` | Tela de Login com troca rápida de perfil e validação |
| **REQ 03** | **Recuperação de Senha** | `POST /api/auth/forgot-password` | Modal interativo com feedback ao usuário |
| **REQ 04** | **Gestão de Tutores** | `CRUD /api/tutors` | Listagem, busca em tempo real por CPF/nome e formulário |
| **REQ 05** | **Gestão de Animais** | `CRUD /api/animals` | Cadastro de pets associado a tutores, espécies e alergias |
| **REQ 06** | **Gestão de Veterinários**| `CRUD /api/vets` | Cadastro com CRMV, horários e especialidade médica |
| **REQ 07** | **Agendamento de Consultas**| `POST /api/appointments` | Agendamento dinâmico com cálculo de duração e horário |
| **REQ 08** | **Cancelamento com Justificativa** | `POST /api/appointments/:id/cancel` | Regra de negócio obrigatória: exige justificativa (mín. 5 chars) |
| **REQ 09** | **Visualização da Agenda** | `GET /api/appointments` | Grade visual com filtros por período, médico e status |

---

## 🛠️ Tecnologias e Padrões Sênior Aplicados

- **Separação de Preocupações (SoC):** Desacoplamento estrito entre apresentação (Frontend), regras de negócio (Services) e transporte de dados (Controllers/Routes).
- **Graceful Shutdown & Tratamento Global de Erros:** Servidor Node escuta sinais `SIGTERM` e `SIGINT` para fechamento limpo e middlewares capturam exceções sem derrubar o processo.
- **Resiliência e Arquitetura Offline-First:** O `ApiService` do Frontend comunica-se com o backend e conta com camada desacoplada para contingência.
- **Tipagem Estática de Ponta a Ponta:** TypeScript configurado com `strict: true` tanto no frontend quanto no backend.
- **Acessibilidade:** Modo de leitura facilitada (*Easy-Read Mode*) persistido localmente.

---

## 📋 Pré-requisitos

- **Node.js**: >= 18.x (Recomendado v20 LTS)
- **npm**: >= 9.x

---

## 💻 Como Rodar o Sistema Localmente

### 1. Clonar o repositório
```bash
git clone https://github.com/deivisnan-bispo/VetCare_Eng_Software.git
cd VetCare_Eng_Software/VetCare_Eng_Software1
```

### 2. Instalar as dependências de todo o Monorepo
Na raiz do projeto, instale todas as dependências de ambos os workspaces de uma só vez:
```bash
npm install --legacy-peer-deps
```

### 3. Executar o sistema

#### Opção A: Rodar Backend e Frontend em paralelo (Recomendado)
```bash
npm run dev:all
```

#### Opção B: Rodar apenas o Frontend (Porta 3000)
```bash
npm run dev:frontend
# ou: npm run dev
```

#### Opção C: Rodar apenas o Backend API RESTful (Porta 3001)
```bash
npm run dev:backend
```

### 4. Compilação e Checagem Estática de Tipos
```bash
# Valida TypeScript no frontend e backend simultaneamente
npm run lint

# Gera as builds de produção
npm run build
```

---

## 🌐 Endpoints da API RESTful (Backend)

O backend roda em `http://localhost:3001/api`:

- `GET  /api/health` — Verificação de integridade da API
- `POST /api/auth/login` — Autenticação de usuários (REQ 02)
- `POST /api/auth/forgot-password` — Solicitação de reset de senha (REQ 03)
- `GET  /api/auth/users` — Listagem de usuários do sistema
- `GET  /api/tutors` — Listagem de tutores (suporta `?search=`) (REQ 04)
- `POST /api/tutors` — Cadastro de tutor
- `PUT  /api/tutors/:id` — Atualização de tutor
- `DELETE /api/tutors/:id` — Remoção de tutor (com validação de dependências)
- `GET  /api/animals` — Listagem de animais (suporta `?tutorId=` e `?search=`) (REQ 05)
- `POST /api/animals` — Cadastro de animal
- `GET  /api/vets` — Listagem do corpo clínico (REQ 06)
- `GET  /api/appointments` — Listagem de consultas (suporta `?date=`, `?vetId=`, `?status=`) (REQ 09)
- `POST /api/appointments` — Agendamento de consulta (REQ 07)
- `POST /api/appointments/:id/cancel` — Cancelamento com justificativa formal obrigatória (REQ 08)
- `GET  /api/clinic/config` — Dados institucionais e responsável técnico (CRMV)

---

## 🔑 Credenciais de Acesso (Demonstração)

| Papel | Nome | E-mail de Acesso | Foco no Sistema |
| :--- | :--- | :--- | :--- |
| **Veterinária** | Dra. Larissa Pinheiro | `larissa.leoncio@ufba.br` | Atendimento clínico, prontuários e prescrições. |
| **Recepcionista** | Roberto Lima | `recepcao@vetcare.com.br` | Agendamentos, recepção, cadastro de tutores e animais. |
| **Administrador** | Carlos Mendes | `admin@vetcare.com.br` | Visão executiva, relatórios e gestão de equipe. |

---

## 📐 Architecture Decision Records (ADRs)

- [**ADR 001**](docs/adr/ADR-001-frontend-react-typescript.md): Adoção do React 19 com TypeScript e Vite.
- [**ADR 002**](docs/adr/ADR-002-tailwind-design-system-acessibilidade.md): Design System Responsivo com Tailwind CSS v4 e Acessibilidade.
- [**ADR 003**](docs/adr/ADR-003-camada-de-servicos-e-persistencia.md): Camada de Serviços Centralizada e Persistência Híbrida.
- [**ADR 004**](docs/adr/ADR-004-migracao-arquitetura-monorepo.md): Migração para Arquitetura Monorepo Profissional (Backend RESTful + Frontend SPA).
