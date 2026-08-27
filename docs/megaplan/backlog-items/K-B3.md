# K-B3: Criar agendamento manual pelo admin

## Metadata

| Field | Value |
|-------|-------|
| ID | K-B3 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | K-B1 |
| Target | src/lib/admin/actions.ts, src/app/admin/agenda/page.tsx |
| Last updated | 2026-08-27 |
| Validated-by | — |

## Outcome

Camila cadastra um agendamento direto na agenda (sem o cliente passar pelo site),
pré-requisito da série recorrente de K-B4.

## Scope

- [x] `src/lib/admin/actions.ts`: `createBookingAsAdmin(input)` — sem Turnstile, sem
      rate limit, sem hold; grava `status='confirmed'` direto. Chama `createBooking` de
      `src/lib/booking/service.ts` sem alterá-la (reaproveita 100% do mapeamento de
      overlap `23P01` e do espelho tentativo no Google Calendar) e, no sucesso, confirma
      o booking e atualiza o evento do Calendar para `confirmed`.
- [x] Formulário em `src/app/admin/agenda/page.tsx`: nome, telefone, e-mail, serviço,
      local (clínica/home spa), data/hora, observações.

## Non-goals

- Turnstile/rate-limit — o admin já está autenticado (`requireAdminClient()`).
- Editar um booking existente (já existe `updateBookingStatus`; mover data/hora fica
  fora deste item).

## Dependencies / blockers

- K-B1 (a data/hora escolhida precisa bater com a grade nova).

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/createBookingAsAdmin.test.ts` | conflito de horário devolve mensagem tratada (não o erro cru do Postgres); falha do Google Calendar não derruba a criação do booking |

## Verification & Acceptance Criteria

- [x] `npx jest src/__tests__/unit/createBookingAsAdmin.test.ts` — red (2/2) antes do
      código, green (2/2) depois
- [x] `npm test` completo (331/331) e `npm run lint` limpos; `tsc --noEmit` sem erros
      nos arquivos tocados
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [x] `SPEC.md` compilado e atual (`python scripts/megaplan/compile_spec.py K-B3`)

## Traceability

- Glossary: [[Booking]], [[Espelho (mirror)]]
- ADR: —
- Related items: K-B1, K-B4

## Notes

Formulário não tem teste de UI dedicado (só a action) — mesmo nível de cobertura usado
em outros CRUDs simples do admin (ex.: Serviços, Promoções antes do I-B24). O
comportamento crítico (mapeamento de erro, confirmação, Calendar best-effort) mora todo
na action, que está testada.
