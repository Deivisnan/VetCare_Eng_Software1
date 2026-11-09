# ADR 004: Migração para Arquitetura Monorepo Profissional (Backend RESTful + Frontend SPA)

## Status
Aprovado

## Contexto
Originalmente, a Sprint 1 do VetCare concentrou a implementação na interface do usuário com persistência em camada isolada via `StorageService`. Para atender aos padrões avançados de Engenharia de Software da disciplina e preparar a solução para implantação em produção, surgiu a necessidade de desacoplar formalmente a aplicação em:
1. Um **Frontend SPA** reativo (React 19 + TypeScript + Vite + Tailwind CSS).
2. Um **Backend RESTful** estruturado em arquitetura em camadas (Express + TypeScript + Controllers/Services/Repositories).
3. Uma estrutura de governança de código centralizada em **Monorepo** com *workspaces* nativos do Node/npm.

## Decisão
Decidiu-se:
1. **Adotar Arquitetura Monorepo**: Centralizar o versionamento do projeto nas pastas `/frontend` e `/backend` gerenciadas via NPM Workspaces no `package.json` raiz.
2. **Estrutura Limpa no Backend**: Organizar o backend sob o princípio de Separação de Preocupações (*Separation of Concerns*):
   - `controllers/`: Tratamento de requisições e respostas HTTP.
   - `services/`: Regras de negócio do domínio veterinário (ex: obrigatoriedade de justificativa em cancelamentos do REQ 08, consistência referencial tutor-animal).
   - `repositories/`: Camada de persistência desacoplada da infraestrutura.
   - `middlewares/`: Tratamento centralizado de erros (*Global Error Handler*), logs e CORS.
   - `routes/`: Roteamento modular por domínio funcional (`/api/auth`, `/api/tutors`, `/api/animals`, `/api/vets`, `/api/appointments`).
3. **Resiliência e Arquitetura Offline-First no Frontend**: Criação do serviço `ApiService` para consumo dos endpoints HTTP com integração contínua e suporte a fallback gracioso caso a API esteja em manutenção.

## Consequências
- **Positivas:**
  - Código profissional de nível sênior, com contratos de API RESTful claros e documentados.
  - Facilidade de desenvolvimento: comandos raiz unificados (`npm run dev:all`, `npm run dev:frontend`, `npm run dev:backend`).
  - Preparado para testes automatizados unitários e de integração (Jest/Supertest/Vitest).
  - Independência de ciclo de vida e build entre cliente e servidor, preservando a facilidade de deploy conjunto ou isolado (Docker, Render, Vercel, Railway).
- **Negativas / Mitigações:**
  - Execução simultânea de dois processos locais (Node na porta 3001 e Vite na porta 3000); mitigado pelo script orquestrador com o pacote `concurrently`.

