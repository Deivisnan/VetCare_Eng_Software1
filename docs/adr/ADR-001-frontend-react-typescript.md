# ADR 001: Adoção do React 19 com TypeScript e Vite na Arquitetura Frontend

## Status
Aprovado

## Contexto
O projeto VetCare necessita de uma interface rica, reativa e de alta usabilidade para gerenciar operações em tempo real de uma clínica veterinária (agendamentos, consultas em andamento, prontuário e controle financeiro). Além disso, a aplicação precisa operar de forma ágil em dispositivos móveis e desktops, garantindo integridade de tipos em todas as entidades de negócio (Tutores, Animais, Consultas, Prontuários).

## Decisão
Decidiu-se adotar:
1. **React 19** como biblioteca de interface baseada em componentes funcionais e hooks.
2. **TypeScript (v5+)** para garantir tipagem estática rigorosa das entidades do domínio médico e financeiro (`User`, `Tutor`, `Animal`, `Appointment`, `ClinicalRecord`, etc.).
3. **Vite** como ferramenta de automação de build e servidor de desenvolvimento ultrarrápido com Hot Module Replacement (HMR).

## Consequências
- **Positivas:**
  - Redução drástica de erros em tempo de execução via checagem estática (`tsc --noEmit`).
  - Modularização clara entre componentes de interface (`src/components`), visões de tela (`src/views`) e serviços (`src/services`).
  - Inicialização e recompilação quase instantâneas durante o desenvolvimento.
- **Negativas / Mitigações:**
  - Curva de aprendizado associada aos novos recursos do React 19 e TypeScript; mitigada pela padronização das interfaces em `src/types/index.ts`.

