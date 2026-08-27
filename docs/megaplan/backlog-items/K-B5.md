# K-B5: Progresso da série e cancelar restantes

## Metadata

| Field | Value |
|-------|-------|
| ID | K-B5 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | K-B4 |
| Target | src/app/admin/agenda/page.tsx |
| Last updated | 2026-08-27 |
| Validated-by | — |

## Outcome

Camila vê, na agenda, o progresso de cada sessão de uma série ("4/10") e cancela de
uma vez as sessões futuras de um cliente que encerrou o pacote, sem apagar o
histórico das sessões já realizadas.

## Scope

- [x] `src/lib/booking/recurrence.ts` (novo, puro/testável isolado): `seriesProgressLabel`
      deriva "sessão X/Y" ordenando os bookings já carregados do mesmo
      `recurrence_group_id` por `starts_at` — sem query nova, sem coluna extra.
      `futureSessionIdsInSeries` deriva os ids do grupo com `starts_at > now` e
      `status !== 'cancelled'`.
- [x] `src/app/admin/agenda/page.tsx`: rótulo de progresso na lista (coluna Serviço) e
      botão "Cancelar sessões restantes" (usa `futureSessionIdsInSeries` +
      `updateBookingStatus` já existente, um `Promise.all`). **Não** entrou no
      calendário (`AdminCalendar.tsx`) — a lista já cobre o caso de uso pedido por
      Camila (ver Notes).

## Non-goals

- Reagendar a série inteira de uma vez.
- Editar o número total de sessões depois de criada a série.

## Dependencies / blockers

- K-B4 (precisa existir `recurrence_group_id`).

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/RecurringSeries.test.tsx` | rótulo de progresso correto (ex.: "sessão 4/10"); cancelar restantes não toca sessões já realizadas |

## Verification & Acceptance Criteria

- [x] `npx jest src/__tests__/unit/RecurringSeries.test.tsx` — red (module not found)
      antes do código, green (4/4) depois
- [x] `npm test` completo (337/337), `npm run lint` limpos e `tsc --noEmit` sem erros
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [x] `SPEC.md` compilado e atual (`python scripts/megaplan/compile_spec.py K-B5`)

## Traceability

- Glossary: [[Série recorrente (recurring series)]]
- ADR: —
- Related items: K-B4

## Notes

Ladder aplicado: nenhuma query nova nem coluna de contagem — `getBookings()` já traz
todos os bookings para a lista, então progresso e "restantes" são derivados em memória
com funções puras testadas isoladamente (sem precisar montar a página inteira em RTL).

Progresso/cancelar-restantes só aparece na visão Lista, não no `AdminCalendar.tsx` — o
componente de calendário é só apresentação sobre o mesmo array de bookings (ver I-B11);
adicionar lá é repetir a mesma lógica numa segunda superfície sem pedido explícito.
Adicionar se Camila usar o calendário no dia a dia e sentir falta.

### K-B5.B1 — `seriesProgressLabel` calculado duas vezes por linha
- **Severidade:** baixa (custo, não correção — `filter`+`sort` sobre a lista inteira de
  bookings, duas vezes por linha renderizada)
- **Achado por:** `/code-review high`
- **Arquivo:** `src/app/admin/agenda/page.tsx`
- **Fix:** o valor agora é calculado uma vez por linha (fora do JSX) e reusado no guard
  e no texto.
- **Status:** corrigido.
