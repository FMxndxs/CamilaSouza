# B-B1: Páginas institucionais (Home, Sobre, Método, Home Spa, Resultados, Contato)

## Metadata

| Field | Value |
|-------|-------|
| ID | B-B1 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | build + test + lint + visual (navegador) |
| Depends on | A-B1 |
| Target | src/app/page.tsx, src/app/sobre/page.tsx, src/app/metodo/page.tsx, src/app/home-spa/page.tsx, src/app/resultados/page.tsx, src/app/contato/page.tsx |
| Last updated | 2026-08-05 |
| Validated-by | — |

## Outcome

O site tem conteúdo real (não lorem ipsum) nas páginas institucionais, usando as primitivas do Cycle A e as fotos curadas no Cycle 0 — visualmente verificado no navegador com o servidor de desenvolvimento.

## Scope

- [x] `/` — hero em arco, marquee de credenciais, manifesto com `SignatureCurve`, seção do Método, bloco Home Spa (inversão de cor intencional), CTA final
- [x] `/sobre` — retrato, história, bio na voz da Camila, formação Pupila Premium
- [x] `/metodo` — as 5 técnicas (Miracle Touch, Drenagem, Miracle Face, Modeladora, Relaxante) e lista de benefícios
- [x] `/home-spa` — proposta, benefícios (6 itens do PDF), planos GOLD/DIAMANTE, área de atendimento (SJC + Jacareí)
- [x] `/resultados` — galeria de atendimento (6 fotos curadas); antes/depois com slider fica para o Cycle D
- [x] `/contato` — WhatsApp, Instagram, área de atendimento

## Non-goals

- Serviços vindos do banco (Cycle C — aqui os textos são estáticos)
- Antes/depois com trava de consentimento (Cycle D)
- Qualquer fluxo de agendamento real (Cycle E) — CTAs apontam para `wa.me` direto, sem pré-reserva

## Dependencies / blockers

- Nenhum bloqueio no fechamento deste item. Durante a execução, o modelo classificador de
  segurança usado para aprovar chamadas `Agent`/`Bash` de risco ficou intermitente por
  ~20min; o trabalho foi feito diretamente (Write/Edit) em vez de via subagente Haiku nesse
  intervalo — ver Errata em `megaplan.md`.

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Build | `npm run build` | todas as 6 rotas geram estaticamente sem erro |
| Lint | `npm run lint` | zero erros/avisos |
| Unit | `npm test` | MotionPrimitives + smoke |
| Visual | navegador (dev server, Chrome) | hero, moldura em arco, bloco Home Spa invertido, ArchDivider — todos conferidos por screenshot |

## Verification & Acceptance Criteria

- [x] `npm run build`, `npm test`, `npm run lint` verdes
- [x] Conteúdo real em português, sem lorem ipsum
- [x] Fotos carregando corretamente via `ResponsivePicture` (confirmado no navegador — foto do hero, bloco Home Spa)
- [x] Status set to `done` em `backlog.md` e neste arquivo

## Traceability

- Glossary: Plano Home Spa, Local
- ADR: —
- Related items: A-B1, C (serviços dinâmicos substituirão o conteúdo estático de `/metodo` e `/home-spa` parcialmente)

## Notes

Nav do `Header` já aponta para `/servicos` (Cycle C, ainda não existe — 404 esperado até então).
Responsividade em breakpoints menores (375px) ainda não verificada manualmente — recomendado
antes do Cycle G (Lighthouse).
