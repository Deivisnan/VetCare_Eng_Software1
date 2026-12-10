# ADR 006: Arquitetura Tolerante a Falhas, Validação Estrita e Padrões de UX Resiliente

## Status
Aprovado

## Contexto
Sistemas clínicos e hospitalares não podem apresentar falhas silenciosas, telas em branco em caso de erro de renderização, travamentos por requisições lentas ou quebras de layout em dispositivos móveis/tablets usados nos consultórios. Além disso, o uso de caixas nativas do navegador (`alert()` / `confirm()`) degrada a experiência profissional e bloqueia a thread da interface.

## Decisão
Decidiu-se adotar um conjunto coeso de mecanismos de resiliência em ambas as camadas do Monorepo:
1. **Backend Tolerante a Falhas:**
   - **Validação de Entrada em Tempo de Execução com Zod:** Todos os payloads de entrada dos 17 requisitos são validados por schemas Zod antes de atingir o banco.
   - **Mapeamento Semântico de Erros (`AppError` + `errorHandler`):** Códigos nativos do PostgreSQL (`23505` unicidade, `23503` chave estrangeira, `23514` check constraint, `ECONNREFUSED`) são traduzidos em respostas HTTP precisas (`400`, `401`, `403`, `404`, `409`, `503`) com mensagens legíveis em português.
   - **Retry na Inicialização & Graceful Shutdown:** A API aguarda o PostgreSQL estar pronto com backoff automático (`waitForDatabase`) e encerra servidor HTTP e pool de conexões de forma ordenada em `SIGTERM`/`SIGINT`.
   - **Headers de Segurança:** Uso do middleware `helmet` e política explícita de CORS.
2. **Frontend Resiliente & UX Impecável:**
   - **React `ErrorBoundary`:** Isola eventuais falhas de renderização exibindo uma tela de recuperação limpa sem corromper o estado da sessão.
   - **Cliente HTTP com Timeout e Retry (`ApiService`):** Uso de `AbortController` (timeout de 15s), retentativa automática em falhas transitórias de rede/5xx em leituras (`GET`) e interceptação global de `401` para encerramento seguro de sessão expirada.
   - **Carregamento Parcial Seguro (`Promise.allSettled`):** Evita que a falha de um endpoint secundário impeça a renderização dos demais módulos operacionais, exibindo banner de reconexão quando o banco estiver inacessível.
   - **Sistema Global de Feedback (`FeedbackProvider`):** Substituição integral de `alert()` e `window.confirm()` por notificações Toast empilháveis e modais de confirmação acessíveis (`role="dialog"`, `aria-modal="true"`).
   - **Responsividade Total Sem Quebras:** Proteção global contra overflow horizontal, tabelas com rolagem horizontal isolada, modais em formato *Bottom Sheet* no mobile e formulários em grids adaptativos (`grid-cols-1 sm:grid-cols-2/3`).

## Consequências
- **Positivas:**
  - Experiência fluida, previsível e consistente de smartphones (`360px`) até monitores widescreen (`1920px+`).
  - Alta confiabilidade operacional mesmo diante de quedas momentâneas de rede ou entradas inválidas.
- **Negativas / Mitigações:**
  - Maior rigor na definição de contratos de erro e schemas Zod; mitigado pela centralização de tipos e utilitários compartilhados.

