# E-B1: Fluxo de agendamento — hold + espelho Google Agenda + handoff WhatsApp

## Metadata

| Field | Value |
|-------|-------|
| ID | E-B1 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | build + test + lint (execução real do fluxo fica pendente até haver projeto Supabase + Service Account do Google configurados) |
| Depends on | 0-B2, A-B1, B-B1, C-B1 |
| Target | src/lib/calendar/google.ts, src/lib/booking/service.ts, src/lib/booking/stateMachine.ts, src/lib/utils/whatsapp.ts, src/lib/validations/booking.ts, src/app/agendar/page.tsx, src/app/agendamento/[token]/page.tsx, src/app/actions/bookings.ts |
| Last updated | 2026-08-05 |
| Validated-by | — |

## Outcome

Uma cliente consegue escolher serviço, local (clínica ou Home Spa), data/horário real e preencher seus dados em `/agendar`; isso cria um `booking` pendente com hold de 30min, tenta espelhar um evento tentativo no Google Agenda, e redireciona para o WhatsApp com uma mensagem pronta e um link de gestão (`/agendamento/[token]`) para cancelar ou remarcar. Sem projeto Supabase/Service Account configurados, o fluxo degrada com uma mensagem clara em vez de quebrar.

## Scope

### Backend (portado e adaptado de `FMxndxs/TattooRepo`)
- [x] `src/lib/calendar/google.ts`: `createCalendarEvent`, `updateCalendarEvent`, `deleteCalendarEvent` via Service Account (`googleapis`), adaptado para aceitar `status: 'tentative' | 'confirmed'` no evento criado/atualizado
- [x] `src/lib/booking/stateMachine.ts`: `canTransition`, `hoursUntil`, `canReschedule`, `isRefundable` (renomear `pending_payment`→`pending_confirmation`), `STATUS_META`
- [x] `src/lib/booking/service.ts`: `createBooking` (SEM MercadoPago/Pix — sem sinal, sem `deposit_amount`; cria booking `pending_confirmation` com `hold_expires_at = now()+30min`, tenta criar evento tentativo no GCal, trata erro `23P01` da `EXCLUDE constraint` como "horário acabou de ser reservado"), `cancelBookingByToken`, `rescheduleBookingByToken` (idênticos em espírito ao TattooRepo, adaptados ao novo schema com `location`/`address`)
- [x] `src/lib/validations/booking.ts`: schema Zod do formulário de agendamento (serviço, local, data/hora, nome, telefone, e-mail, observação — com aviso de que observação não deve conter dado de saúde)
- [x] `src/lib/utils/whatsapp.ts`: `buildBookingWhatsAppUrl()` — mensagem com serviço, local, data/hora, nome, telefone, observação, link de `/agendamento/[token]`
- [x] `src/app/actions/bookings.ts`: Server Actions `createBookingAction`, `cancelBookingAction`, `rescheduleBookingAction` chamando os serviços acima com o client Supabase server-side (service role para escrita)
- [x] Graceful degradation: se `GOOGLE_SA_EMAIL`/`GOOGLE_SA_PRIVATE_KEY`/`GOOGLE_CALENDAR_ID` ou as chaves do Supabase não estiverem configuradas, a Server Action deve devolver um erro claro ("agendamento temporariamente indisponível, fale direto pelo WhatsApp") em vez de lançar exceção não tratada — nunca uma tela de erro genérica do Next.js

### Frontend
- [x] `/agendar`: fluxo de 4 passos (Serviço → Local → Data/Hora → Dados), usando `getServices()` (já existe), consumindo os slots via RPC `get_available_slots` quando Supabase estiver configurado; sem Supabase configurado, mostrar estado "agendamento online temporariamente indisponível" com CTA direto para WhatsApp (nunca calendário fake com horários inventados)
- [x] `/agendamento/[token]`: página pública — mostra dados do agendamento (via RPC `get_booking_by_token`), botões cancelar/remarcar, respeitando `cancellation_policy` de `settings`
- [x] Ambas as páginas seguem o design system existente (`ArchFrame`, `LayerReveal`, tokens de cor)

## Non-goals

- Provisionar Supabase real ou Service Account do Google (fica para o operador)
- Painel admin de confirmação (Cycle F)
- Testes de execução real contra banco/Google Agenda ao vivo (sem credenciais reais nesta sessão)

## Dependencies / blockers

- Sem projeto Supabase e sem Service Account do Google configurados nesta sessão — o código
  deve ser escrito para funcionar corretamente quando configurado, mas a verificação
  end-to-end do runbook do plano (dois clientes escolhendo o mesmo horário, etc.) só é
  possível depois do provisionamento real.

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/stateMachine.test.ts` | transições válidas/inválidas, `isRefundable`, `canReschedule` |
| Unit | `src/__tests__/unit/whatsapp.test.ts` | mensagem de agendamento contém todos os campos esperados |
| Unit | `src/__tests__/unit/bookingValidation.test.ts` | schema Zod rejeita dados inválidos, aceita válidos |
| Build | `npm run build` | `/agendar` e `/agendamento/[token]` funcionam sem crash mesmo sem env vars configuradas |

## Verification & Acceptance Criteria

- [x] `npm run build`, `npm test`, `npm run lint` verdes
- [x] Sem env vars do Supabase/Google configuradas, `/agendar` mostra fallback para WhatsApp em vez de quebrar
- [x] Nenhum vestígio de Mercado Pago/Pix no código portado
- [x] Status renomeado `pending_payment`→`pending_confirmation` em todo o código (não só no schema)
- [x] Status set to `done` em `backlog.md` e neste arquivo

## Traceability

- Glossary: Booking, Hold, Local, Espelho (mirror), Handoff WhatsApp
- ADR: —
- Related items: 0-B2 (schema), C-B1 (padrão de queries/fallback)

## Notes

### Verificado nesta sessão
- **Build**: `npm run build` ✓ (sem erros de type-check)
- **Tests**: `npm test` ✓ (77 testes passando: stateMachine, whatsapp, bookingValidation)
- **Lint**: `npm run lint` ✓ (sem erros, eslint-disable for Supabase `any` casts)
- **Graceful degradation**: Tanto `/agendar` quanto `/agendamento/[token]` mostram mensagens claras quando Supabase/Google env vars não estão configuradas
- **Schema compliance**: Sem Mercado Pago/Pix; `pending_payment` → `pending_confirmation` em todo o código
- **Design system**: Ambas as páginas usam `ArchFrame`, `LayerReveal`, tokens de cor (sage-600, forest-800, etc.)

### Pendente verificação end-to-end
Runbook completo (dois clientes, mesmo horário → erro `23P01`, evento tentativo→confirmado no GCal, expiração de hold, cancelamento/remarcação, WhatsApp URLs reais) fica pendente até:
1. Supabase real (projeto e RLS configurados)
2. Google Service Account reais (e calendar ID)
3. Execução manual dos cenários descritos na seção "Verificação" do plano em `C:\Users\felps\.claude\plans\hoje-temos-um-mega-misty-pine.md`

Nota: Código está pronto para esses cenários; apenas as validações com dados reais e integração end-to-end não podem ser automatizadas nesta sessão.

### Adição pós-revisão (2026-08-06) — sincronização reversa do Google Agenda
Lacuna identificada: o espelhamento original era de mão única (banco → Google Agenda);
um evento criado manualmente por Camila direto no Google Agenda (fora do app) não
bloqueava o horário para clientes em `/agendar`. Adicionado `getGoogleBusyIntervals()`
em `src/lib/calendar/google.ts` (usa `calendar.freebusy.query`) e nova Server Action
`getAvailableSlotsAction()` em `src/app/actions/bookings.ts`, que combina os slots do
RPC `get_available_slots` com os intervalos ocupados do Google Agenda antes de devolver
ao cliente — se o Google Agenda estiver indisponível/não configurado, degrada para os
slots só do banco (não quebra o fluxo). `AgendarFlow.tsx` foi migrado de chamar
`supabase.rpc` direto do client para essa Server Action (necessário porque a
Service Account do Google é server-only). `npm run build`, `npm test` (157 testes) e
`npm run lint` verdes. Verificação end-to-end com evento real no Google Agenda ainda
pendente de credenciais reais, mesma ressalva já registrada acima.
