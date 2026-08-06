# I-B9: Página "Meus agendamentos"

## Metadata

| Field | Value |
|-------|-------|
| ID | I-B9 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | I-B1, I-B2 |
| Target | src/app/minha-conta/agendamentos/page.tsx |
| Last updated | 2026-08-06 |
| Validated-by | — |

## Outcome

Uma cliente logada vê a lista dos próprios agendamentos (passados e futuros, com status) e
um link para cada um gerenciar (cancelar/remarcar) via a página de token já existente.

## Scope

- [x] `src/app/minha-conta/agendamentos/page.tsx`: server component que lista `bookings`
      filtrados por `.eq('user_id', user.id)` (RLS de I-B1 garante o isolamento real),
      ordenados por `starts_at` desc; cada item mostra serviço, data/hora, status, e link
      para `/agendamento/[manage_token]` (já existente desde Cycle E)
- [x] Redireciona para `/` se não logado — **desvio do plano**: usa `redirect()` do
      `next/navigation` direto no server component (mais forte que o "padrão client-side"
      mencionado no plano, e mais simples de implementar/testar num Server Component)

## Non-goals

- Edição de perfil (nome/telefone/endereço) — fora de escopo deste cycle
- Cancelamento/remarcação direto nesta página (delega para `/agendamento/[token]`, que já
  cobre esse fluxo)

## Dependencies / blockers

- I-B1 (`bookings.user_id` + RLS de leitura própria)
- I-B2 (`AuthContext` com `user`)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/MinhaContaAgendamentos.test.tsx` | lista bookings da conta logada; não mostra bookings de outra conta; link de gerenciar aponta para o token correto |

## Verification & Acceptance Criteria

- [x] Testes unitários passam (3 novos; suíte completa: 211/211)
- [ ] Teste manual: pendente até I-B1 ser aplicado a um projeto Supabase real — o
      isolamento entre contas depende da RLS `"own bookings select"` em produção, não é
      algo que um teste unitário com client mockado consiga provar (ver Notes)
- [x] Lint/typecheck limpos
- [x] Documentação (glossário) atualizada
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)

## Traceability

- Glossary: [[Conta (customer account)]], [[Booking]]
- ADR: —
- Related items: I-B1, I-B2, I-B4, I-B6

## Notes

Ponytail: é o payoff natural de ter conta — se o escopo precisar ser cortado, este é o item
mais seguro de deixar para depois (o pré-preenchimento em I-B6 já justifica a existência de
contas por si só).

O teste unitário mocka o client Supabase, então `.eq('user_id', user.id)` é verificado por
estar presente no código (a chamada é feita), não que o RLS de fato bloqueia outra conta —
isso só se prova contra um projeto Supabase real (mesma pendência de todos os itens que
dependem de I-B1 nesta sessão).
