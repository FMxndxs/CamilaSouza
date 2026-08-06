# I-B1: Tabela `profiles` + trigger + RLS + `bookings.user_id`

## Metadata

| Field | Value |
|-------|-------|
| ID | I-B1 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | SQL review + RLS test (deferred: requires live Supabase project) |
| Depends on | — |
| Target | docs/database/migrations/102_customer_accounts.sql |
| Last updated | 2026-08-06 |
| Validated-by | — |

## Outcome

Uma cliente autenticada tem um `profiles` row (nome/telefone/endereço) vinculado à sua
conta Supabase, e um `booking` pode ser rastreado até essa conta via `bookings.user_id`.

## Scope

- [x] `docs/database/migrations/102_customer_accounts.sql`:
  - `profiles (id uuid PK references auth.users, first_name text, last_name text,
    phone text, address jsonb null, created_at timestamptz default now())`
  - `handle_new_user()` trigger (padrão de `imagination3D`'s `019_profile_phone_on_signup.sql`):
    insere em `profiles` a partir de `raw_user_meta_data` (first_name/last_name/phone) no
    `INSERT` em `auth.users`
  - RLS em `profiles`: dono lê/edita a própria linha (`auth.uid() = id`); sem acesso público
  - `ALTER TABLE bookings ADD COLUMN user_id uuid NULL REFERENCES auth.users(id)`
  - RLS adicional em `bookings`: dono pode `SELECT` seus próprios bookings
    (`auth.uid() = user_id`) — sem alterar as políticas de admin já existentes

## Non-goals

- Não migra a whitelist de admin para `profiles` (permanece em `admin_users`, ver I-B5)
- Não adiciona campos de pagamento/gateway a `profiles` ou `bookings`

## Dependencies / blockers

- Nenhum bloqueio de código. Execução real (rodar a migration) depende de projeto Supabase
  live, como todas as migrations anteriores deste projeto (ver `project-setup-progress` na
  memória operacional).

## Test plan

| Level | File | Intent |
|-------|------|--------|
| SQL review | `docs/database/migrations/102_customer_accounts.sql` | trigger insere profile completo; RLS nega leitura de profile de outra conta; RLS permite dono ler seus bookings |
| Manual (pós-provisionamento) | Supabase SQL editor | criar usuário de teste via `auth.signUp`, confirmar `profiles` populado e `bookings.user_id` gravável |

## Verification & Acceptance Criteria

- [x] Revisão SQL completa (nenhum projeto Supabase provisionado nesta sessão para aplicar
      ao vivo — operador optou por rodar todas as migrations pendentes de uma vez depois,
      ver Notes)
- [x] `handle_new_user()` cobre first_name/last_name/phone vindos de `raw_user_meta_data`
- [ ] RLS de `profiles` e da nova política de `bookings` testadas manualmente (dono vs. não-dono) — pendente até a migration ser aplicada
- [x] Documentação (glossário) atualizada
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)

## Traceability

- Glossary: [[Conta (customer account)]], [[Perfil (profile)]]
- ADR: —
- Related items: I-B2, I-B5, I-B6, I-B9

## Notes

Porta o padrão de `docs/database/migrations/019_profile_phone_on_signup.sql` do repo de
referência `FMxndxs/imagination3D`, adaptado (sem `email_confirm`/campos que não existem
aqui). Segue o mesmo padrão de `101_camila_domain.sql` (RLS habilitado em toda tabela nova).

**Drift:** segue o mesmo precedente de `0-B2` — o SQL foi revisado a fundo mas não aplicado
a um projeto Supabase real nesta sessão; o operador decidiu seguir com o resto do código do
Cycle I e rodar `102_customer_accounts.sql` junto com as demais pendências quando validar
tudo de uma vez (ver memória `project-setup-progress`). Itens que dependem deste
(`I-B2`+) já assumem o schema descrito aqui.
