# K-B2: Grade de horários por dia da semana no admin

## Metadata

| Field | Value |
|-------|-------|
| ID | K-B2 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | K-B1 |
| Target | src/lib/admin/actions.ts, src/app/admin/disponibilidade/page.tsx |
| Last updated | 2026-08-27 |
| Validated-by | — |

## Outcome

Camila monta, para cada dia da semana, a grade exata de horários que atende (ex.:
terça 09/11/13/15/17, quarta 08/10/12/14/16), sem tamanho fixo e sem editar SQL.

## Scope

- [x] `src/lib/admin/actions.ts`: `setWeekdaySlots(weekday, times: string[])` — apaga as
      linhas daquele `weekday` em `availability_rules` e insere uma linha por horário
      (`start_time = times[i]`, `end_time = times[i] + 1h`). Reaproveita
      `requireAdminClient()`.
- [x] `src/app/admin/disponibilidade/page.tsx`: substitui o formulário de
      janela+ativo por uma grade de checkboxes por dia da semana (06:00–21:00 de hora
      em hora) mais um input de horário livre para qualquer horário fora dessa faixa.
      Sem limite de quantos horários por dia. Botão "copiar de outro dia".
- [x] Mantém a seção `time_off` como está (fora de escopo).

## Non-goals

- Override de horário por data específica (`time_off` + K-B3 já cobrem folga e encaixe
  avulso).
- Granularidade diferente de 1h para o input livre.

## Dependencies / blockers

- K-B1 (a RPC precisa já tratar `availability_rules` como âncora, não janela, antes de a
  UI gravar uma linha por horário).

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/DisponibilidadeGrid.test.tsx` | marcar/desmarcar horários chama `setWeekdaySlots` com a lista certa; horário livre entra ordenado na lista |

## Verification & Acceptance Criteria

- [x] `npx jest src/__tests__/unit/DisponibilidadeGrid.test.tsx` — falha observada antes
      do código de produção (3/3 red), passa depois (3/3 green)
- [x] `npm test` completo (329/329) e `npm run lint` limpos (0 erros; warnings
      pré-existentes não relacionados a este item)
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [x] `SPEC.md` compilado e atual (`python scripts/megaplan/compile_spec.py K-B2`)

## Traceability

- Glossary: [[Grade de horários (weekday slot grid)]]
- ADR: —
- Related items: K-B1

## Notes

`setWeekdaySlots` faz delete+insert sequencial, não uma transação real (Supabase JS não
expõe transação multi-statement fora de uma RPC dedicada) — comentário `ponytail:` no
código documenta o teto: se o insert falhar após o delete, a tela recarrega do estado
real do banco e não mostra dado inconsistente, só um dia temporariamente vazio. Upgrade
para uma RPC transacional só se isso incomodar na prática.

### K-B2.B1 — corrida de cliques na mesma grade de dia perdia toggles
- **Severidade:** alta (perda silenciosa de dado — a UI mostrava marcado, o banco não
  salvava)
- **Achado por:** `/code-review high`
- **Arquivo:** `src/app/admin/disponibilidade/page.tsx`
- **Sintoma:** marcar dois horários do mesmo dia em sequência rápida (antes do primeiro
  `setWeekdaySlots` resolver, ~1-2s de round-trip real no Supabase) fazia o segundo
  clique sobrescrever o primeiro.
- **Causa:** `handleToggleHour` calculava `next` a partir de `timesForWeekday(rules,
  weekday)` lido do estado React da render atual — se dois cliques aconteciam antes do
  primeiro `await setWeekdaySlots(...)` resolver e atualizar `rules`, os dois liam o
  mesmo estado obsoleto.
- **Fix:** `saveWeekdaySlots` agora atualiza `rules` de forma otimista, de forma
  síncrona, antes do `await` da chamada ao servidor — reverte no erro. Como cada clique
  é um evento de usuário separado (sempre depois de um re-render), o próximo clique já
  lê o resultado do anterior.
- **Verificação:** `src/__tests__/unit/DisponibilidadeGrid.test.tsx` — teste novo
  simulando dois cliques antes da promise resolver, red → green.
- **Status:** corrigido.

### K-B2.B2 — horário desativado (`is_active=false`) aparecia marcado e era reativado
- **Severidade:** média
- **Achado por:** `/code-review high`
- **Arquivo:** `src/app/admin/disponibilidade/page.tsx`
- **Sintoma:** uma linha herdada com `is_active=false` (formato de janela pré-K-B1)
  renderizava como checkbox marcado; qualquer salvamento seguinte daquele dia
  reescrevia a linha com `is_active: true`, reativando um horário que tinha sido
  desligado de propósito.
- **Causa:** `timesForWeekday` não filtrava por `is_active`.
- **Fix:** `timesForWeekday` agora ignora linhas com `is_active === false`.
- **Verificação:** teste novo em `DisponibilidadeGrid.test.tsx`, red → green.
- **Status:** corrigido.

### K-B2.B3 — horário livre perto da meia-noite quebrava a grade do dia inteiro
- **Severidade:** alta (perda de dado — dia inteiro esvaziado)
- **Achado por:** `/code-review high`
- **Arquivo:** `src/lib/admin/actions.ts` (`addOneHour`)
- **Sintoma:** adicionar um horário livre entre 23:00 e 23:59 gerava `end_time` do dia
  seguinte (`00:xx`), violando `check (end_time > start_time)` de `availability_rules`;
  como `setWeekdaySlots` já tinha apagado as linhas do dia antes do insert falhar, o
  dia ficava sem nenhum horário.
- **Causa:** `addOneHour` somava 1h com `% 24`, estourando pra `00:xx` em vez de
  travar no fim do dia.
- **Fix:** `addOneHour` agora satura em `23:59:59` quando a hora de início é 23.
- **Verificação:** `src/__tests__/unit/setWeekdaySlots.test.ts` (novo), red → green.
- **Status:** corrigido.
