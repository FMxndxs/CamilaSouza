# K-B6: Sessões com data/hora independentes na série de cliente fixo

## Metadata

| Field | Value |
|-------|-------|
| ID | K-B6 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | K-B4 |
| Target | src/lib/admin/actions.ts, src/lib/booking/weeklySuggestions.ts, src/app/admin/agenda/page.tsx |
| Last updated | 2026-08-27 |
| Validated-by | — |

## Outcome

Camila cadastra uma série de sessões para um cliente fixo mesmo quando nem toda
sessão cai no mesmo dia da semana/horário — ela gera uma sugestão semanal como
ponto de partida e ajusta (ou adiciona) sessões individualmente antes de criar.

## Scope

- [x] `src/lib/booking/weeklySuggestions.ts` (novo, puro, sem `'use server'`):
      `suggestWeeklySessions(weekday, time, startDate, count)` — devolve
      `{ date, time }[]` semanais consecutivos (mesma aritmética UTC-safe que existia
      em `weeklyDates` dentro de K-B4, movida pra cá porque agora é só um atalho de UI,
      não faz mais parte do contrato do servidor).
- [x] `src/lib/admin/actions.ts`: `createRecurringBookings` mudou de assinatura —
      recebe `{ ...dadosDoCliente, sessions: { starts_at }[] }` em vez de
      `weekday/time/startDate/sessionCount`. O servidor não sabe mais que "série"
      significa "semanal"; só cria um booking por item de `sessions`, todos com o
      mesmo `recurrence_group_id`, sucesso parcial como antes. `weeklyDates()` (privada
      do módulo) foi removida — virou `suggestWeeklySessions`.
- [x] `src/app/admin/agenda/page.tsx`: o formulário "Cliente fixo / pacote de sessões"
      ganhou duas partes — (1) gerador de sugestão (dia da semana + horário + data de
      início + nº de sessões + botão "Gerar sugestão") que popula (2) uma lista
      editável de sessões (data + horário por linha, botão remover, botão "+
      Adicionar sessão" para incluir uma fora do padrão). "Criar série" envia a lista
      como está no momento do clique — sugestão intacta, editada, ou só sessões
      avulsas.

## Non-goals

- Padrões não-semanais mais complexos no gerador de sugestão (quinzenal, "toda
  segunda terça do mês") — se surgir a necessidade, ela edita a lista na mão por
  enquanto.
- Reordenar/arrastar linhas da lista.

## Dependencies / blockers

- K-B4 (reaproveita `createBookingAsAdmin` e o conceito de `recurrence_group_id`).

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/weeklySuggestions.test.ts` | 10 sugestões a partir de uma terça são terças consecutivas às 09:00 (America/Sao_Paulo); sem deslocamento por fuso |
| Unit | `src/__tests__/unit/createRecurringBookings.test.ts` (reescrito) | aceita sessões com dias/horários diferentes entre si; mesmo `recurrence_group_id` em todas; uma sessão em conflito não aborta as demais |

## Verification & Acceptance Criteria

- [x] `npx jest src/__tests__/unit/weeklySuggestions.test.ts
      src/__tests__/unit/createRecurringBookings.test.ts` — red (module not found /
      0 sucessos) antes do código, green (4/4) depois
- [x] `npm test` completo (339/339); `npm run lint` pegou 1 erro real (`Trash2` não
      importado no JSX novo), corrigido e relimpo; `tsc --noEmit` sem erros
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [x] `SPEC.md` compilado e atual (`python scripts/megaplan/compile_spec.py K-B6`)

## Traceability

- Glossary: [[Série recorrente (recurring series)]]
- ADR: —
- Related items: K-B4, K-B5

## Notes

Pedido do operador após K-B4/K-B5 já estarem em `review`: "cliente fixo deve poder
ser agendado em dias e horários diferentes também, não necessariamente apenas o
mesmo dia e horário da semana". Tratado como B-item novo (não como bug de K-B4) —
o comportamento original não estava errado, só era mais restrito do que o produto
precisa agora.

### K-B6.B1 — sessão confirmada podia ficar órfã do grupo se o vínculo falhasse
- **Severidade:** média
- **Achado por:** `/code-review high`
- **Arquivo:** `src/lib/admin/actions.ts` (`createRecurringBookings`)
- **Sintoma:** se o update que grava `recurrence_group_id` numa sessão falhasse (rede
  instável, erro transitório do Supabase) depois do booking já criado e confirmado, a
  função reportava falha e seguia — mas o booking confirmado continuava ocupando o
  horário, invisível pra `seriesProgressLabel`/`futureSessionIdsInSeries` (K-B5), sem
  jeito de "Cancelar sessões restantes" alcançar, e sem o admin ter o ID pra achar na
  mão.
- **Fix:** o vínculo ao grupo agora tenta de novo uma vez antes de reportar falha —
  mitiga erros transitórios sem introduzir uma fila/retry mais elaborada (fora de
  escopo pro volume de uma agenda de uma esteticista só).
- **Verificação:** `createRecurringBookings.test.ts` — teste novo simulando falha na
  primeira tentativa e sucesso na segunda, red → green.
- **Status:** corrigido (mitigado — uma falha persistente em duas tentativas ainda
  reporta como falha, comportamento inalterado nesse caso).
