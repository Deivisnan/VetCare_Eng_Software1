# ADR 005: Persistência Relacional com PostgreSQL 16, Transações ACID e Autenticação JWT/Bcrypt

## Status
Aprovado (Substitui a [ADR-003](./ADR-003-camada-de-servicos-e-persistencia.md))

## Contexto
Na primeira entrega (Sprint 1 — 30%), o projeto utilizou persistência em memória no backend e armazenamento em navegador no frontend para validar rapidamente os fluxos de recepção. Para a entrega final (100% dos requisitos funcionais), tornou-se imprescindível evoluir para um banco de dados relacional de nível de produção que garanta persistência durável, integridade referencial rigorosa, consultas analíticas performáticas e autenticação criptografada real — eliminando integralmente qualquer dependência de mocks ou dados simulados em cliente.

## Decisão
Decidiu-se implementar:
1. **PostgreSQL 16 (via `pg` / node-postgres com Connection Pool):**
   - Schema relacional normalizado composto por **12 tabelas** (`clinic_config`, `users`, `password_reset_tokens`, `veterinarians`, `tutors`, `animals`, `appointments`, `clinical_records`, `vaccinations`, `prescriptions`, `payments`, `notifications`) e **13 índices** estratégicos para consultas operacionais e relatórios.
   - Todas as consultas utilizam **queries parametrizadas (`$1, $2, ...`)**, prevenindo ataques de SQL Injection.
   - Operações críticas multi-entidade — como a finalização de atendimento clínico (`POST /api/clinical/finalize-attendance`), que grava simultaneamente prontuário, vacina opcional, prescrição opcional, atualização de status da consulta e atualização de peso do animal — são executadas dentro de **transações ACID (`BEGIN` / `COMMIT` / `ROLLBACK`)**.
2. **Orquestração Reprodutível via Docker Compose:**
   - Inclusão de `docker-compose.yml` com imagem `postgres:16-alpine`, `healthcheck`, volume persistente e porta configurável (`5434` por padrão para evitar colisão com instâncias locais de PostgreSQL na `5432`).
   - Migrações idempotentes (`npm run db:migrate`) e carga inicial limpa de produção (`npm run db:seed` com opção `--reset`).
3. **Segurança Real (JWT + Bcrypt + RBAC):**
   - Senhas armazenadas exclusivamente como hashes `bcryptjs` (custo 10).
   - Autenticação via tokens assinados **JSON Web Tokens (JWT)** com validação de expiração.
   - Middlewares dedicados (`authenticate` e `authorize`) aplicando controle de acesso baseado em papéis (`admin`, `veterinario`, `recepcionista`) diretamente na API.
   - Recuperação de senha (REQ 03) com emissão e persistência de códigos temporários com hash e expiração de 15 minutos na tabela `password_reset_tokens`.

## Consequências
- **Positivas:**
  - Integridade referencial garantida pelo próprio SGBD (`FOREIGN KEY`, `UNIQUE`, `CHECK`), evitando dados órfãos ou duplicados.
  - Remoção total de `StorageService` e de quaisquer controles de demonstração/teste na interface.
  - Desempenho previsível com pool de conexões e índices no PostgreSQL (latência < 5ms local).
- **Negativas / Mitigações:**
  - Exige instância do PostgreSQL ativa para operar; mitigado pelo `docker-compose.yml` de 1 comando (`npm run db:up`), retry automático na conexão ao subir a API e instruções detalhadas no `README.md` para Docker e PostgreSQL nativo.

