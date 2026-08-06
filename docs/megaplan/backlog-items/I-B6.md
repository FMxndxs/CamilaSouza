# I-B6: Pré-preencher wizard de agendamento para logada

## Metadata

| Field | Value |
|-------|-------|
| ID | I-B6 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | I-B2 |
| Target | src/components/booking/AgendarFlow.tsx, src/app/actions/bookings.ts, src/lib/booking/service.ts |
| Last updated | 2026-08-06 |
| Validated-by | — |

## Outcome

Uma cliente logada não digita de novo nome/telefone/e-mail/endereço no passo 4 do wizard —
os dados do `profile` já vêm preenchidos — e o booking criado fica vinculado à conta dela.

## Scope

- [x] `AgendarFlow.tsx`: se `useAuth().profile`/`user` existir, pré-popular
      `customer_name`/`customer_phone`/`customer_email` — **desvio do plano**: os valores são
      derivados a cada render (`defaultCustomerName` etc.), não gravados em `formData` via
      `useEffect` + `setState` (isso violava a regra `react-hooks/set-state-in-effect` do
      lint e causaria re-renders em cascata); os inputs continuam totalmente editáveis, só
      mostram o valor da conta como ponto de partida. Endereço (`address`) não foi
      pré-preenchido nesta rodada — ver Notes
- [x] `createBookingAction` / `createBooking` / `bookingDataSchema` / `CreateBookingParams`:
      aceitam `user_id` opcional e gravam em `bookings.user_id` quando presente
- [x] Convidada (sem conta) mantém o formulário completo atual — nenhuma regressão

## Non-goals

- Não força criação de conta para agendar (guest continua funcionando exatamente como hoje)

## Dependencies / blockers

- I-B2 (precisa de `profile` no `AuthContext`)
- I-B1 (precisa de `bookings.user_id`)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/bookingValidation.test.ts` | (estender) booking com `user_id` válido passa; sem `user_id` continua passando (guest) |
| Unit | `src/__tests__/unit/AgendarFlow.test.tsx` | logada com profile completo pula digitação manual no passo 4; guest vê formulário completo |

## Verification & Acceptance Criteria

- [x] Testes unitários passam (3 novos em `AgendarFlow.test.tsx`; suíte completa: 196/196)
- [ ] Teste manual: logada com profile completo chega ao passo 4 já preenchido — pendente
      até I-B1 ser aplicado a um projeto Supabase real
- [x] Guest (sem login) não regride — comportamento idêntico ao atual (testado)
- [x] Lint/typecheck limpos
- [x] Documentação (glossário) atualizada
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)

## Traceability

- Glossary: [[Conta (customer account)]], [[Perfil (profile)]], [[Booking]]
- ADR: —
- Related items: I-B1, I-B2, I-B7, I-B8, I-B9

## Notes

Sequenciado antes de I-B7/I-B8 porque os três editam `AgendarFlow.tsx` — evita conflito de
merge entre os itens do próprio cycle.

Endereço de Home Spa não foi pré-preenchido: `profiles.address` normalmente está vazio (não
há UI ainda para a cliente cadastrar um endereço padrão fora do próprio wizard) e o
formulário de endereço já é tratado no passo 2, que I-B8 vai revisitar de qualquer forma —
melhor adicionar lá do que duplicar lógica agora.
