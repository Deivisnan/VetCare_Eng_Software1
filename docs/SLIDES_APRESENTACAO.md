# Roteiro de Apresentação em Slides (PowerPoint)
## Projeto VetCare - Sprint 1 (Primeira Etapa de Implementação)

---

### Slide 1: Capa
- **Título:** VetCare — Sistema de Gestão para Clínicas Veterinárias
- **Subtítulo:** Primeira Etapa de Implementação (Sprint 1 · 30% dos Requisitos)
- **Disciplina:** Engenharia de Software
- **Integrantes da Equipe:** [Nomes dos membros]
- **Data:** Novembro de 2026

---

### Slide 2: Contexto e Visão Geral do VetCare
- **O Problema:** Clínicas veterinárias sofrem com prontuários físicos dispersos, falhas no acompanhamento vacinal e perda de tempo no agendamento de consultas.
- **A Solução:** Um sistema web e responsivo focado na rotina assistencial e administrativa da clínica.
- **Diferenciais:** 
  - Interface acessível com modo de leitura facilitada (*Easy-Read*).
  - Controle de perfis de usuário (Admin, Recepcionista, Veterinário).
  - Navegação ágil tanto em computadores quanto em tablets/smartphones.

---

### Slide 3: Escopo da Sprint 1 (30% dos Requisitos)
- **Estratégia de Priorização:** Foco no fluxo crítico e cadastros fundamentais (sem os quais a clínica não opera).
- **Requisitos Entregues:**
  - **REQ 02 & REQ 03:** Autenticação por perfis (RBAC) e recuperação de senha.
  - **REQ 04:** Gestão de Tutores (cadastro, busca rápida por nome/CPF).
  - **REQ 05:** Gestão de Animais (cadastro completo com espécie, raça e alergias).
  - **REQ 06:** Gestão do Corpo Clínico (Veterinários, CRMV e especialidades).
  - **REQ 07, REQ 08 & REQ 09:** Módulo completo de Agendamento, Cancelamento com justificativa obrigatória e Visualização da Agenda.

---

### Slide 4: Arquitetura da Solução e Decisões de Projeto (ADRs)
- **Monorepo Profissional:** Gerenciado via NPM Workspaces, desacoplando rigorosamente `/frontend` e `/backend`.
- **Backend RESTful:** Express + TypeScript com arquitetura em camadas (Controllers, Services, Repositories).
- **Frontend SPA Reativo:** React 19 + TypeScript + Vite + Tailwind CSS v4 com cliente HTTP resiliente (Offline-First).
- **Architecture Decision Records (ADRs):**
  - **ADR 001:** Tipagem estática rigorosa das entidades clínicas com TypeScript.
  - **ADR 002:** Componentes acessíveis e modo para profissionais seniores (*Easy-Read*).
  - **ADR 003:** Abstração de persistência com contratos de repositório.
  - **ADR 004:** Migração para arquitetura Monorepo e API RESTful desacoplada.

---

### Slide 5: Demonstração Prática do Sistema
- **1. Login Multi-Perfil:** Demonstração do acesso como Recepcionista e Veterinária.
- **2. Cadastro de Tutor e Animal:** Criação de novo paciente com histórico clínico inicial.
- **3. Agendamento de Consulta:** Marcação em tempo real com seleção de horário e médico.
- **4. Controle de Agenda:** Filtragem de consultas agendadas, em atendimento e canceladas.

---

### Slide 6: Qualidade e Boas Práticas de Engenharia
- **Repositório Estruturado:** Código limpo e componentizado no GitHub.
- **Instruções Claras:** `README.md` detalhado com pré-requisitos e passos de execução.
- **Validação de Código:** Build de produção (`npm run build`) e checagem de tipos (`tsc`) com 100% de aprovação e zero erros.

---

### Slide 7: Conclusão e Próximas Sprints
- **Meta Atingida:** Os 30% dos requisitos funcionais foram entregues e validados com sucesso.
- **Próximos Passos (Sprint 2 - 70% restantes):**
  - Integração do atendimento clínico ao vivo com emissão de receitas (REQ 10 e REQ 13).
  - Prontuário eletrônico unificado e histórico de exames (REQ 11).
  - Módulo de vacinação e disparo de notificações automáticas via WhatsApp (REQ 12 e REQ 16).
  - Controle de pagamentos, fluxo de caixa e relatórios analíticos (REQ 14, 15 e 17).

