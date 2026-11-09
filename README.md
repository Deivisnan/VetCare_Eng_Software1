# 🐾 VetCare - Sistema de Gestão para Clínica Veterinária

[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-purple.svg)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-v4-38bdf8.svg)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

O **VetCare** é um sistema integrado de gestão para clínicas e hospitais veterinários desenvolvido no âmbito da disciplina de Engenharia de Software. O software foi concebido para automatizar e otimizar desde a recepção de pacientes e marcação de consultas até prontuários médicos, vacinação, prescrição digital e controle financeiro.

---

## 🚀 Entregáveis da Sprint 1 (Primeira Etapa - 30% dos Requisitos)

Nesta primeira etapa de implementação, foram selecionados e entregues os **requisitos funcionais centrais e de alta prioridade**, constituindo o núcleo transacional da clínica:

| Código | Requisito Funcional | Descrição | Status na Sprint 1 |
| :---: | :--- | :--- | :---: |
| **REQ 02** | **Autenticação de Usuários (RBAC)** | Login baseado em perfis (*Administrador*, *Recepcionista*, *Veterinário*) com controle de visualização e permissões por papel. | ✅ Concluído |
| **REQ 03** | **Recuperação de Senha** | Modal e fluxo simulado para solicitação de redefinição de credenciais de acesso. | ✅ Concluído |
| **REQ 04** | **Gestão de Tutores (Clientes)** | Cadastro completo (CPF, telefone, e-mail, endereço residencial), listagem, pesquisa em tempo real e edição. | ✅ Concluído |
| **REQ 05** | **Gestão de Animais (Pacientes)** | Cadastro de pets vinculado ao tutor, espécie (canina, felina, etc.), raça, sexo, peso, data de nascimento e alergias. | ✅ Concluído |
| **REQ 06** | **Gestão de Veterinários** | Cadastro de médicos veterinários com número de CRMV, especialidade clínica, telefones de contato e horários de trabalho. | ✅ Concluído |
| **REQ 07** | **Agendamento de Consultas** | Marcação de consultas vinculando paciente, tutor, veterinário, tipo (Rotina, Cirurgia, Emergência, etc.), data e horário. | ✅ Concluído |
| **REQ 08** | **Cancelamento de Consultas** | Cancelamento de consultas agendadas com exigência de justificativa formal registrada no sistema. | ✅ Concluído |
| **REQ 09** | **Visualização e Controle da Agenda** | Exibição em calendário e cartões com filtros por data, status (Agendada, Em Atendimento, Concluída) e médico responsável. | ✅ Concluído |

> *Nota: Os módulos adicionais da aplicação (Atendimento Clínico - REQ 10, Prontuário - REQ 11, Vacinas - REQ 12, Prescrições - REQ 13 e Financeiro - REQ 14/15) já se encontram com bases avançadas implementadas no código-fonte, antecipando as próximas sprints.*

---

## 🛠️ Tecnologias Utilizadas

- **Frontend Core**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite 8](https://vitejs.dev/)
- **Estilização & Design System**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Ícones & Animações**: [Lucide React](https://lucide.dev/) & [Motion](https://motion.dev/)
- **Acessibilidade**: Modo de Leitura Facilitada (*Easy-Read Mode*) com contraste elevado e fontes aumentadas para telas compactas e usuários seniores.
- **Persistência**: Camada desacoplada `StorageService` em LocalStorage com semente (*seed*) rica de dados clínicos de Salvador/BA.

---

## 📋 Pré-requisitos

Certifique-se de ter instalado em sua máquina:
- **Node.js**: versão 18 ou superior (recomendado Node v20 LTS).
- **npm**: versão 9 ou superior.

---

## 💻 Como Rodar o Sistema Localmente

### 1. Clonar o repositório
```bash
git clone https://github.com/deivisnan-bispo/VetCare_Eng_Software.git
cd VetCare_Eng_Software/VetCare_Eng_Software1
```

### 2. Instalar as dependências
```bash
npm install --legacy-peer-deps
```

### 3. Iniciar o servidor de desenvolvimento
```bash
npm run dev
```

O terminal exibirá a URL de acesso local (geralmente `http://localhost:3000` ou `http://localhost:5173`). Abra o link no seu navegador.

### 4. Executar verificação de tipos e compilação
```bash
# Checagem estática de tipos TypeScript
npm run lint

# Build de produção
npm run build
```

---

## 🔑 Contas Pré-cadastradas para Testes

O sistema já é inicializado com usuários pré-configurados para validação imediata de cada perfil:

| Papel | Nome | E-mail de Acesso | Foco no Sistema |
| :--- | :--- | :--- | :--- |
| **Veterinária** | Dra. Larissa Pinheiro | `larissa.leoncio@ufba.br` | Atendimento clínico, prontuários, vacinas e prescrições. |
| **Recepcionista** | Roberto Lima | `recepcao@vetcare.com.br` | Cadastro de tutores e animais, marcação e cancelamento de consultas. |
| **Administrador** | Carlos Mendes | `admin@vetcare.com.br` | Acesso global, relatórios, caixa financeiro e gestão de usuários. |

*(Em ambiente de demonstração, qualquer senha informada é aceita para os e-mails acima, e há botões de login rápido com 1 clique na tela inicial).*

---

## 📁 Estrutura de Diretórios

```text
├── docs/                      # Documentação de Engenharia de Software e ADRs
│   └── adr/                   # Architecture Decision Records
│       ├── ADR-001-frontend-react-typescript.md
│       ├── ADR-002-tailwind-design-system-acessibilidade.md
│       └── ADR-003-camada-de-servicos-e-persistencia.md
├── src/
│   ├── components/            # Componentes reutilizáveis (Navbar, Sidebar, Modais, Drawer)
│   ├── services/              # Camada de abstração e persistência (StorageService)
│   ├── types/                 # Definições estritas de tipos e interfaces TypeScript
│   ├── utils/                 # Formatadores de CPF, moeda, datas e telefone
│   ├── views/                 # Telas e módulos do sistema (Agenda, Tutores, Animais, etc.)
│   ├── App.tsx                # Roteamento de telas e estado raiz da aplicação
│   ├── main.tsx               # Ponto de entrada do React
│   └── index.css              # Configurações globais do Tailwind CSS
├── package.json               # Dependências e scripts npm
├── tsconfig.json              # Configurações do compilador TypeScript
└── vite.config.ts             # Configuração do bundler Vite
```

---

## 📐 Registro de Decisões Arquiteturais (ADRs)

Todas as decisões arquiteturais tomadas durante a concepção e implementação do VetCare estão documentadas na pasta [`docs/adr/`](docs/adr/):
- **ADR 001**: Adoção do React 19 com TypeScript e Vite.
- **ADR 002**: Design System com Tailwind CSS v4 e Modo de Acessibilidade (Easy-Read).
- **ADR 003**: Camada de Serviços Centralizada e Persistência Híbrida para a Sprint 1.

---

## 👥 Equipe do Projeto
Projeto desenvolvido para a disciplina de Engenharia de Software.
