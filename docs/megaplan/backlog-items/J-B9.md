# J-B9: Plano Home Spa — renomear GOLD→OURO e frequência 3x/semana

## Metadata

| Field | Value |
|-------|-------|
| ID | J-B9 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | 0-B2, C-B1 |
| Target | src/lib/supabase/fallback-data.ts, src/app/home-spa/page.tsx, docs/database/migrations/107_rename_home_spa_plan_gold_to_ouro.sql, src/__tests__/unit/queries.test.ts |
| Last updated | 2026-08-22 |
| Validated-by | — |

## Outcome

O plano de 60 minutos do Home Spa se chama "OURO" (não mais "GOLD") e sua frequência passa
de 2x para 3x por semana, refletido em todo o código, testes e documentação — decisão
confirmada com a operadora em 2026-08-22 (ver pergunta de grilling em `glossary.md`).

## Scope

- [x] `fallback-data.ts`: `name: "GOLD"` → `name: "OURO"`, `frequency_per_week: 2` → `3`,
      `description` atualizada ("Sessão semanal de 60 minutos, três vezes por semana")
- [x] `101_camila_domain.sql` já estava aplicado em produção — não editado; criada
      `107_rename_home_spa_plan_gold_to_ouro.sql` com `UPDATE ... WHERE name = 'GOLD'`
      (idempotente: roda uma vez, depois não encontra mais linhas `GOLD`)
- [x] `queries.ts`: nenhuma referência literal a `"GOLD"` encontrada (lê do banco/fallback
      sem hardcode de nome de plano) — nada a mudar
- [x] `database.ts`: `name` é `string`, não union type literal — nada a mudar
- [x] `home-spa/page.tsx`: `isGold` → `isOuro`, `plan.name === "GOLD"` → `"OURO"`,
      metadata description "Planos GOLD e DIAMANTE" → "Planos OURO e DIAMANTE", comentário
      "Planos GOLD/DIAMANTE redesenhados" → "Planos OURO/DIAMANTE redesenhados"
- [x] Testes: `queries.test.ts` — fixtures e asserções atualizadas para "OURO"/3x;
      `ServicosPage.test.tsx` não referenciava o plano, sem mudança necessária

## Non-goals

- Mudar o plano DIAMANTE (90min, 2x/semana) — permanece igual, briefing não pediu alteração
- Mudar preços — não mencionados no briefing para este item

## Dependencies / blockers

- Depends on 0-B2 (schema), C-B1 (página Home Spa dinâmica)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/queries.test.ts` | plano retornado como "OURO", `frequency_per_week=3` |
| Unit | `src/__tests__/unit/ServicosPage.test.tsx` | renderização do card do plano com o novo nome/frequência |

## Verification & Acceptance Criteria

- [x] `red`: `queries.test.ts` observado falhando (2/2) com "OURO"/3x antes da implementação
- [x] `green`: `npm test` das suítes tocadas verde após a implementação
- [x] `npm test` (suíte completa): 299 passam; as mesmas 2 falhas pré-existentes de
      `paletteContrast.test.ts` documentadas em J-B7 (não relacionadas a este item)
- [x] `npm run tsc` sem erros; lint com 1 warning pré-existente (`bgTint` não usado,
      confirmado em `git show HEAD` antes deste item)
- [x] Nenhuma ocorrência residual de `"GOLD"` no código-fonte (`grep -ri "GOLD" src/` limpo;
      só restam a migration histórica `101` e a nova migration de correção `107`)
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [ ] `SPEC.md` compilado e atual
- [x] Migration `107_rename_home_spa_plan_gold_to_ouro.sql` aplicada manualmente no
      Supabase real pelo operador — concluído em 2026-08-22

## Traceability

- Glossary: Plano Home Spa (atualizado nesta sessão — ver `glossary.md`)
- ADR: —
- Related items: C-B1, J-B10

## Notes

Decisão de grilling registrada em 2026-08-22: renomear GOLD→OURO **e** mudar frequência de
2x→3x/semana, conforme o briefing (opção "Sim, renomear e mudar p/ 3x", confirmada pela
operadora via `AskUserQuestion`). Este item é pré-requisito de J-B10 (copy da página Home
Spa), que referencia o plano pelo novo nome.
