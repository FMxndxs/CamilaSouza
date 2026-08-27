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

### K-B3.B1 — evento do Google Calendar nunca virava "confirmed"
- **Severidade:** alta (bug funcional silencioso — sem erro, sem log, o evento ficava
  "tentative" pra sempre)
- **Achado por:** `/code-review high`
- **Arquivo:** `src/lib/admin/actions.ts` (`createBookingAsAdmin`)
- **Sintoma:** nenhum — é isso que tornava grave. O código lia
  `(result.booking as any).gcal_event_id`, mas `BookingResult.booking` (tipo `Booking`
  em `types/booking.ts`) nunca teve esse campo; `createBooking` só grava
  `gcal_event_id` na linha do banco via um update interno separado, nunca no objeto
  que devolve. `gcalEventId` era sempre `undefined`, o `if` nunca entrava, e
  `updateCalendarEvent` nunca era chamado.
- **Causa raiz:** o teste original (`createBookingAsAdmin.test.ts`) mockava
  `createBooking` devolvendo `booking: { ..., gcal_event_id: 'gcal-1' }` — um formato
  que a função real nunca produz — mascarando o bug.
- **Fix:** o próprio update de confirmação agora busca o campo
  (`.update(...).eq('id', ...).select('gcal_event_id').single()`) em vez de tentar ler
  do retorno de `createBooking`.
- **Verificação:** `createBookingAsAdmin.test.ts` reescrito com o formato real de
  `BookingResult.booking` (sem `gcal_event_id`) — red → green; teste novo cobrindo
  explicitamente a busca do campo.
- **Status:** corrigido.

### K-B3.B2 — título do evento perdia o nome do serviço ao confirmar
- **Severidade:** baixa
- **Achado por:** `/code-review high`
- **Sintoma:** `createBooking` cria o evento tentativo com título
  `"{cliente} — {serviço}"`; o passo de confirmação sobrescrevia com
  `"{cliente} — agendamento"`, um título genérico, mesmo com o nome do serviço
  disponível em `result.booking.service_name`.
- **Fix:** o título de confirmação agora reusa `result.booking.service_name`.
- **Status:** corrigido (mesmo commit de K-B3.B1).

### K-B3.B3 — `createBookingAsAdmin` sem try/catch
- **Severidade:** baixa
- **Achado por:** `/code-review high`
- **Sintoma:** um erro inesperado (ex.: `requireAdminClient()` lançando) propagava
  como exceção não tratada da server action, em vez do formato `{success, error}` que
  o resto do código e a UI esperam.
- **Fix:** função inteira envolvida em `try/catch`, igual ao resto de `actions.ts`.
- **Verificação:** teste novo mockando `requireAdminClient` rejeitando — red → green.
- **Status:** corrigido.

### K-B3.B4 — fuso horário implícito no agendamento manual único
- **Severidade:** baixa (só afeta ambientes com runtime fora de America/Sao_Paulo)
- **Achado por:** `/code-review high`
- **Arquivo:** `src/app/admin/agenda/page.tsx` (`handleCreateBooking`)
- **Sintoma:** o formulário de agendamento único convertia `starts_at` via
  `new Date(...).toISOString()`, dependente do fuso do runtime que interpreta a
  string (na prática, o navegador de quem preenche); a série recorrente (K-B4/K-B6)
  já usava um offset `-03:00` explícito para o mesmo tipo de input.
- **Fix:** agendamento único agora monta a mesma string com offset `-03:00` explícito,
  consistente com o resto do código.
- **Status:** corrigido (sem teste de UI dedicado, ver nota acima sobre cobertura
  deste formulário).
