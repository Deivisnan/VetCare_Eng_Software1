# ADR 002: Design System com Tailwind CSS v4 e Modo de Acessibilidade (Easy-Read)

## Status
Aprovado

## Contexto
O VetCare é operado em cenários diversos: recepção de clínica com computadores desktop, atendimento em consultório via tablets/notebooks e consultas rápidas por veterinários ou recepcionistas via smartphone. Adicionalmente, usuários com dificuldades visuais ou idosos relatam cansaço visual com interfaces médicas densas.

## Decisão
Decidiu-se adotar:
1. **Tailwind CSS v4** para padronização atômica de estilos e layout responsivo (*Mobile First* com Drawer lateral e Bottom Navigation no mobile).
2. **Modo Fácil de Leitura (`Easy-Read Mode`)**: um recurso de acessibilidade persistido localmente que amplia o tamanho das fontes, reforça contrastes e aumenta a área de clique para facilitar o uso por profissionais seniores ou em telas compactas.
3. **Biblioteca de Ícones Lucide React** para sinalização semântica e visual intuitiva das ações.

## Consequências
- **Positivas:**
  - Interface consistente em qualquer resolução de tela (smartphones, tablets e monitores widescreen).
  - Facilidade de manutenção de temas e estilos sem arquivos CSS globais dispersos.
  - Atendimento a boas práticas de acessibilidade e usabilidade (WCAG).
- **Negativas / Mitigações:**
  - Classes utilitárias longas no JSX; mitigado pela componentização de botões, modais e cartões reutilizáveis.

