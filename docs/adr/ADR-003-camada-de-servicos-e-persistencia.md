# ADR 003: Camada de Serviços Centralizada e Persistência Híbrida para a Sprint 1

## Status
Substituído por [ADR-005](./ADR-005-persistencia-postgresql-e-autenticacao-jwt.md) (Vigente apenas durante a Sprint 1 / 30%)

## Contexto
Na primeira fase de implementação (Sprint 1), a prioridade é validar com rapidez o comportamento dos fluxos de negócio, regras de validação (ex: cancelamento com justificativa obrigatória, integridade referencial tutor-animal) e experiência do usuário (UX), minimizando bloqueios de deploy e dependências de infraestrutura de banco de dados em nuvem ou contêineres pesados durante a apresentação acadêmica.

## Decisão
Decidiu-se:
1. Criar uma **camada de abstração de dados e serviços (`StorageService`)** isolada do restante da UI.
2. Implementar a persistência da Sprint 1 via **LocalStorage do navegador** com inicialização automática de massa de dados simulada e realista (*seed* contextualizada na rotina de uma clínica em Salvador/BA).
3. Desenhar todos os métodos do `StorageService` seguindo o padrão Repository, facilitando a substituição futura por chamadas assíncronas a uma API REST, Firebase Firestore ou PostgreSQL com impacto nulo na interface.

## Consequências
- **Positivas:**
  - O sistema funciona 100% *out-of-the-box*, sem necessidade de configurar bancos relacionais locais ou conexões de rede durante a avaliação.
  - Facilidade para rodar testes manuais e demonstração prática imediata.
  - Baixo acoplamento: caso a equipe decida plugar backend Node/Express ou Firebase na Sprint 2, basta alterar o `StorageService`.
- **Negativas / Mitigações:**
  - Dados isolados no navegador do cliente; mitigado pela inclusão de função de reset e seed completa para restabelecimento de estado.
