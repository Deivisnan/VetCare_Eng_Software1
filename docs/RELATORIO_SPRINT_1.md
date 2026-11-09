# VetCare - Sistema Integrado de Gestão Veterinária
## Relatório Técnico da Primeira Etapa de Implementação (Sprint 1 - 30% dos Requisitos)

**Disciplina:** Engenharia de Software  
**Data:** Novembro de 2026  
**Repositório:** [https://github.com/deivisnan-bispo/VetCare_Eng_Software](https://github.com/deivisnan-bispo/VetCare_Eng_Software)

---

### 1. Introdução e Objetivo

O presente documento consolida os resultados da **Etapa 1 de Implementação (Sprint 1)** do projeto **VetCare**, um sistema computacional concebido para automatizar e otimizar os processos gerenciais e assistenciais de uma clínica médico-veterinária.

Em conformidade com as diretrizes acadêmicas, o objetivo desta etapa consistiu em implementar o núcleo fundacional do sistema, contemplando aproximadamente **30% dos requisitos funcionais** estabelecidos na fase de engenharia de requisitos e respeitando a arquitetura de software projetada.

---

### 2. Escopo da Sprint 1: Seleção dos 30% dos Requisitos Funcionais

A especificação de requisitos do VetCare é composta por 17 requisitos funcionais. Para a Sprint 1, a equipe selecionou os requisitos essenciais que constituem o núcleo de cadastros básicos, segurança de acesso e controle da agenda de atendimentos:

| ID | Nome do Requisito | Descrição Técnica e Critérios de Aceite | Prioridade |
| :---: | :--- | :--- | :---: |
| **REQ 02** | **Autenticação de Usuários (RBAC)** | Mecanismo de autenticação com separação de perfis (*Veterinário*, *Recepcionista*, *Administrador*). O sistema restringe o acesso às visões e ações de acordo com o papel logado. | Alta |
| **REQ 03** | **Recuperação de Senha** | Interface para solicitação e simulação de envio de link/código de redefinição de senha para o e-mail cadastrado. | Média |
| **REQ 04** | **Manter Tutores (Clientes)** | Cadastro, listagem com busca dinâmica (por nome ou CPF), edição de dados de contato e endereço completo dos tutores de animais. | Alta |
| **REQ 05** | **Manter Animais (Pacientes)** | Cadastro de animais associados ao tutor, registro de espécie, raça, sexo, pelagem, peso, data de nascimento e alergias prévias. | Alta |
| **REQ 06** | **Manter Veterinários** | Cadastro de médicos veterinários com CRMV, especialidade clínica, telefones e jornadas de atendimento. | Alta |
| **REQ 07** | **Agendar Consulta** | Criação de agendamentos associando data, horário, médico veterinário, paciente animal, tutor e tipo de atendimento (Rotina, Cirurgia, Emergência, etc.). | Alta |
| **REQ 08** | **Cancelar Consulta com Justificativa** | Mecanismo de cancelamento que exige o preenchimento de uma justificativa formal para auditoria e histórico da clínica. | Média |
| **REQ 09** | **Visualizar e Filtrar Agenda** | Exibição em calendário e cartões interativos das consultas, permitindo filtragem por período, status (*Agendada*, *Em Atendimento*, *Concluída*, *Cancelada*) e profissional responsável. | Alta |

---

### 3. Arquitetura da Solução e Decisões de Projeto (ADRs)

A implementação adota uma **arquitetura Monorepo profissional** (gerenciada via NPM Workspaces), garantindo desacoplamento estrito entre a interface do usuário e a camada de serviços e regras de negócio:
- `/frontend`: Aplicação SPA reativa construída com React 19, TypeScript, Vite e Tailwind CSS v4, com cliente HTTP e resiliência offline-first.
- `/backend`: API RESTful estruturada em arquitetura em camadas limpas (Express + TypeScript com Controllers, Services, Repositories e Middlewares de tratamento global de erros e logs).

#### 3.1 Tecnologias Adotadas
- **Frontend Core**: React 19 + TypeScript + Vite.
- **Backend Core**: Node.js + Express + TypeScript com execução desacoplada e graceful shutdown.
- **Estilização & Design System**: Tailwind CSS v4 com suporte a layout responsivo (Mobile First).
- **Acessibilidade (Easy-Read Mode)**: Alternância dinâmica de contraste e tipografia para facilitar o uso por profissionais seniores ou em dispositivos móveis.
- **Padrões de Governança**: NPM Workspaces centralizado na raiz e `.editorconfig` para padronização de código.

#### 3.2 Registro de Decisões de Arquitetura (ADRs)
Para documentar as decisões e eventuais adaptações técnicas em relação à concepção original, foram registradas 4 ADRs formais:
1. **ADR 001 - Adoção do React 19 com TypeScript e Vite**: Justifica a escolha pela integridade de tipos no domínio médico veterinário e rapidez no ciclo de desenvolvimento.
2. **ADR 002 - Design System Responsivo com Tailwind CSS v4 e Modo de Acessibilidade**: Justifica o uso de layout responsivo com Drawer mobile e modo adaptativo de visualização.
3. **ADR 003 - Camada Centralizada de Serviços e Persistência Híbrida**: Na Sprint 1, garantiu o isolamento dos dados e contratos de negócio.
4. **ADR 004 - Migração para Arquitetura Monorepo Profissional**: Documenta a evolução para separação em `/frontend` e `/backend` RESTful com arquitetura limpa, facilitando testes, manutenibilidade e implantação independente.

---

### 4. Demonstração e Instruções de Execução do Sistema

O sistema é entregue 100% funcional e executável em qualquer ambiente com Node.js (>= 18):

```bash
# 1. Clonar o repositório
git clone https://github.com/deivisnan-bispo/VetCare_Eng_Software.git
cd VetCare_Eng_Software/VetCare_Eng_Software1

# 2. Instalar dependências
npm install --legacy-peer-deps

# 3. Rodar em ambiente de desenvolvimento
npm run dev
```

O sistema inicia com dados simulados e permite testar imediatamente o login de três perfis distintos com um clique:
- **Dra. Larissa Pinheiro** (`larissa.leoncio@ufba.br`) - Perfil Veterinária
- **Roberto Lima** (`recepcao@vetcare.com.br`) - Perfil Recepcionista
- **Carlos Mendes** (`admin@vetcare.com.br`) - Perfil Administrador

---

### 5. Considerações Finais e Próximos Passos
A entrega da Sprint 1 cobriu integralmente os 30% dos requisitos propostos, além de estruturar o alicerce para os módulos da Sprint 2 (Prontuário Médico, Vacinas, Prescrições e Financeiro). A suite de código passa sem erros de compilação ou de tipos no TypeScript (`npm run lint`), garantindo estabilidade e manutenibilidade.

