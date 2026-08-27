# K-B4: Série recorrente até fim das sessões

## Metadata

| Field | Value |
|-------|-------|
| ID | K-B4 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | K-B3 |
| Target | docs/database/migrations/110_recurrence.sql, src/lib/admin/actions.ts |
| Last updated | 2026-08-27 |
| Validated-by | — |

## Outcome

Camila cadastra um cliente com dia/horário fixo e número de sessões (pacote); o
sistema cria todos os agendamentos de uma vez e o horário some do agendamento público
enquanto a série estiver ativa — sem tabela de pacote nova, sem motor de recorrência,
sem cron.

## Scope

- [x] `docs/database/migrations/110_recurrence.sql`: `alter table bookings add column
      recurrence_group_id uuid` + índice parcial.
- [x] `src/lib/admin/actions.ts`: `createRecurringBookings({ customer_name,
      customer_phone, customer_email, service_id, location, weekday, time, startDate,
      sessionCount, notes })` — gera as N datas semanais a partir de `startDate` (mesmo
      `weekday`/`time`, aritmética em UTC puro sobre a data, hora de parede fixada em
      `-03:00`), insere cada uma via `createBookingAsAdmin` (K-B3) com o mesmo
      `recurrence_group_id` gerado uma vez. Devolve sucesso parcial
      (`{ successes, failures }`): a constraint `bookings_no_overlap` pode rejeitar uma
      data específica — a função continua as demais e devolve quais falharam.
- [x] Formulário no admin: "Cliente fixo / pacote de sessões" em
      `src/app/admin/agenda/page.tsx`, com resumo de sessões criadas e falhas.
- [x] Extraído `src/lib/booking/weekdays.ts` (constante `WEEKDAYS`) — evita duas cópias
      divergentes da mesma convenção de índice (0=domingo) entre disponibilidade e série
      recorrente.

## Non-goals

- Tabela de pacote/assinatura como entidade própria — a contagem e o término derivam da
  série de bookings.
- Cobrança por pacote.
- Editar a série inteira de uma vez (mover todas as sessões) — cada sessão continua
  editável isoladamente via os fluxos já existentes.

## Dependencies / blockers

- K-B3 (reaproveita a criação de booking direta pelo admin).

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/createRecurringBookings.test.ts` | 10 sessões a partir de uma terça geram 10 terças consecutivas com o mesmo `recurrence_group_id`; uma data em conflito é reportada sem abortar as outras; horário de verão não desloca a hora (`America/Sao_Paulo`) |

## Verification & Acceptance Criteria

- [x] `npx jest src/__tests__/unit/createRecurringBookings.test.ts` — red (2/2) antes do
      código, green (2/2) depois
- [x] `npm test` completo (333/333), `npm run lint` limpos e `tsc --noEmit` sem erros
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [x] `SPEC.md` compilado e atual (`python scripts/megaplan/compile_spec.py K-B4`)

## Traceability

- Glossary: [[Série recorrente (recurring series)]]
- ADR: —
- Related items: K-B3, K-B5, K-B6

## Notes

**Drift (2026-08-27, superado por K-B6):** a assinatura de `createRecurringBookings`
descrita neste item (`weekday/time/startDate/sessionCount`) foi substituída em K-B6 por
`sessions: { starts_at }[]` — o operador pediu que sessões de um mesmo pacote pudessem
cair em dias/horários diferentes entre si, não só um padrão semanal uniforme. O
comportamento *documentado aqui* não reflete mais o código; ver K-B6 para o contrato
atual. Mantido como `review` (não `superseded`) porque a entrega original — série real,
`recurrence_group_id`, sucesso parcial — continua válida; só a forma de entrada mudou.

Fora de escopo deste ciclo (registrado, não construído): lembrete automático de
WhatsApp 24h antes — exige WhatsApp Business API (Meta) + template aprovado + cron; o
handoff continua manual (`wa.me`) como em todo o resto do site.

**Drift documentado (mesmo caso de K-B1):** `110_recurrence.sql` não foi aplicado contra
o Supabase real neste ambiente — sem `psql`/CLI disponível. A coluna
`recurrence_group_id` é referenciada pelo código já revisado e testado (mock), mas
`createRecurringBookings` só grava de verdade depois que o operador rodar a migração no
SQL Editor do Supabase.
