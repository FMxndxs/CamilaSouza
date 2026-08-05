# C-B1: Serviços do banco + página Home Spa dinâmica

## Metadata

| Field | Value |
|-------|-------|
| ID | C-B1 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | build + test + lint |
| Depends on | 0-B2, A-B1, B-B1 |
| Target | src/lib/supabase/, src/types/, src/app/servicos/page.tsx, src/app/servicos/[slug]/page.tsx, src/app/home-spa/page.tsx |
| Last updated | 2026-08-05 |
| Validated-by | — |

## Outcome

`/servicos` e `/servicos/[slug]` passam a existir e (quando houver um projeto Supabase real configurado) exibem os serviços de `101_camila_domain.sql`; sem projeto configurado, caem num fallback estático coerente com os mesmos dados do seed, para que o site continue navegável. `/home-spa` passa a puxar os planos GOLD/DIAMANTE de `home_spa_plans` com o mesmo fallback.

## Scope

- [x] `src/lib/supabase/browser.ts` e `server.ts` — portar o padrão `createClient()` do TattooRepo
- [x] `src/types/domain.ts` — tipos `Service`, `HomeSpaPlan` do schema `101_camila_domain.sql`
- [x] `src/lib/supabase/queries.ts` — `getServices()`, `getServiceBySlug()`, `getHomeSpaPlans()`
- [x] Fallback estático em `src/lib/supabase/fallback-data.ts`: 8 serviços e 2 planos do seed — site navegável sem Supabase configurado
- [x] `/servicos` — grade de cards com `ArchFrame`/`StaggerGroup`, indicações resumidas, CTA para `/servicos/[slug]`
- [x] `/servicos/[slug]` — detalhe com duração, indicações, contraindicações, `allows_home_spa`, CTA WhatsApp
- [x] Atualizar `/home-spa` para consumir `getHomeSpaPlans()` em vez do array estático

## Non-goals

- Provisionar o projeto Supabase real (ainda não existe — fica para o operador ou Cycle G)
- Fluxo de agendamento (Cycle E)
- Painel admin de serviços (Cycle F)

## Dependencies / blockers

- Nenhum projeto Supabase real existe ainda — por isso o fallback estático é obrigatório, não opcional, neste item.

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/queries.test.ts` | fallback estático ativa quando env vars ausentes |
| Build | `npm run build` | `/servicos` e `/servicos/[slug]` geram sem erro mesmo sem Supabase configurado |

## Verification & Acceptance Criteria

- [x] `npm run build`, `npm test`, `npm run lint` verdes
- [x] Site funciona (sem crash) mesmo sem `.env.local` preenchido
- [x] Status set to `done` em `backlog.md` e neste arquivo

## Traceability

- Glossary: Plano Home Spa
- ADR: —
- Related items: 0-B2, B-B1

## Notes

Este item foi delegado a um subagente Haiku (effort medium) após a normalização do
classificador de segurança que esteve intermitente durante A-B1/B-B1.
