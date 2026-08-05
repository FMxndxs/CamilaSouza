# D-B1: Antes & Depois com trava de consentimento + Depoimentos

## Metadata

| Field | Value |
|-------|-------|
| ID | D-B1 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | build + test + lint |
| Depends on | 0-B2, A-B1, B-B1, C-B1 |
| Target | src/lib/supabase/queries.ts, src/types/domain.ts, src/components/ui/BeforeAfterSlider.tsx, src/app/resultados/page.tsx |
| Last updated | 2026-08-05 |
| Validated-by | — |

## Outcome

`/resultados` passa a exibir um comparador interativo de antes/depois (arrastar para revelar) além da galeria de atendimento já existente, e depoimentos reais/fallback — sempre respeitando a trava de consentimento do banco (`before_after.is_published` só é true quando `consent_signed=true and consent_date is not null`, ver `101_camila_domain.sql`).

## Scope

- [x] `src/types/domain.ts`: adicionar tipos `BeforeAfterItem` e `Testimonial` (colunas exatas do schema `before_after` e `testimonials`)
- [x] `src/lib/supabase/queries.ts`: `getBeforeAfterItems()` (filtra `is_published=true` no Supabase; SEM projeto configurado, retorna array vazio — nunca inventar fotos de antes/depois de clientes reais como fallback, isso violaria consentimento) e `getTestimonials()` (filtra `is_published=true`; fallback estático pode usar 2-3 depoimentos genéricos e claramente fictícios só para preencher o layout, com nota no código deixando isso explícito)
- [x] `src/components/ui/BeforeAfterSlider.tsx`: slider de comparação com arraste (mouse + touch), ~80 linhas, sem dependência nova — handle visual com o motivo do arco, rótulos "Antes"/"Depois", legenda e `session_label` abaixo
- [x] `/resultados`: renderizar a seção de antes/depois SOMENTE se `getBeforeAfterItems()` retornar itens (nunca mostrar seção vazia ou com placeholder de corpo de cliente); manter a galeria de atendimento já existente; adicionar seção de depoimentos

## Non-goals

- CRUD de antes/depois e depoimentos no painel admin (Cycle F)
- Upload de imagens (Cycle F)

## Dependencies / blockers

- Sem projeto Supabase real, `getBeforeAfterItems()` sempre retorna vazio — comportamento
  correto e esperado (não é um bug), a seção some da página até haver dados reais e
  consentidos.

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/queries.test.ts` (estender) | `getBeforeAfterItems()` sem env vars retorna `[]`, nunca dados de fallback fictícios |
| Unit | `src/__tests__/unit/BeforeAfterSlider.test.tsx` | arraste move o divisor; teclado (setas) também move (acessibilidade) |
| Build | `npm run build` | `/resultados` funciona com a seção de antes/depois ausente (0 itens) |

## Verification & Acceptance Criteria

- [x] `npm run build`, `npm test`, `npm run lint` verdes
- [x] `getBeforeAfterItems()` nunca retorna dados fictícios de corpo/cliente — fallback é `[]`
- [x] Seção de antes/depois não renderiza (nem título, nem container vazio) quando não há itens
- [x] Status set to `done` em `backlog.md` e neste arquivo

## Traceability

- Glossary: Antes & Depois, Consentimento
- ADR: —
- Related items: 0-B2 (trava de consentimento no banco), C-B1 (padrão de queries/fallback)

## Notes

Este é o item mais sensível do site do ponto de vista de LGPD — a trava de consentimento já
está no banco (CHECK constraint), mas a UI deve tratar "zero itens" como estado normal e
esperado, não como erro, já que nenhum projeto Supabase real existe ainda.
