# I-B2: Estender `AuthContext` — perfil, admin, cadastro, reset de senha

## Metadata

| Field | Value |
|-------|-------|
| ID | I-B2 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | I-B1 |
| Target | src/lib/context/AuthContext.tsx, src/types/domain.ts |
| Last updated | 2026-08-06 |
| Validated-by | — |

## Outcome

Qualquer componente pode saber se há uma cliente logada, ler seu `profile`, saber se ela é
admin, e disparar cadastro/reset de senha — sem duplicar lógica de Supabase Auth.

## Scope

- [x] `AuthContextValue` ganha: `profile: UserProfile | null`, `isAdmin: boolean`,
      `signUp(params): Promise<{ error: string | null }>`,
      `resetPassword(email): Promise<{ error: string | null }>`, `refreshProfile()`
- [x] `fetchProfile(userId)` — busca `profiles` por id; `isAdmin` — busca existência em
      `admin_users` por `user.id` (não migra para campo em `profiles`)
- [x] `signUp` retorna `{ error: 'EMAIL_NOT_CONFIRMED' }` quando `data.session` vier nulo
      (confirmação de e-mail obrigatória), para a UI (I-B3) mostrar "verifique seu e-mail"
- [x] `onAuthStateChange` callback não-async; `fetchProfile`/checagem de admin disparados com
      `void` fora do lock (evita o deadlock de Navigator Lock documentado no ref)
- [x] Mantém a tolerância a Supabase não configurado que o arquivo já tem (`try/catch` no
      `createClient()`)

## Non-goals

- Não adiciona OAuth/social login
- Não expõe `resetPassword` fluxo de troca de senha em si (só o disparo do e-mail) — a
  página de "nova senha" fica fora deste item se não for pedida por I-B3

## Dependencies / blockers

- I-B1 (tabela `profiles` e RLS precisam existir para `fetchProfile` funcionar)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/authContext.test.tsx` | signUp sem confirmação retorna EMAIL_NOT_CONFIRMED; isAdmin true/false conforme admin_users; signIn/signOut mantêm comportamento atual |

## Verification & Acceptance Criteria

- [x] Testes unitários cobrindo os cenários acima passam (`src/__tests__/unit/authContext.test.tsx`,
      4 testes; suíte completa: 161/161)
- [x] Lint/typecheck limpos
- [x] Nenhuma chamada `await supabase.*` dentro do callback de `onAuthStateChange`
- [x] Documentação (glossário) atualizada
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)

## Traceability

- Glossary: [[Conta (customer account)]], [[Administrador (admin)]]
- ADR: —
- Related items: I-B1, I-B3, I-B4, I-B5, I-B6

## Notes

Porta o padrão de `src/lib/context/AuthContext.tsx` de `FMxndxs/imagination3D`, mas
`isAdmin` consulta `admin_users` (whitelist já usada pelas RLS desde Cycle F) em vez de
`profiles.is_admin` como no repo de referência — ver grilling em `glossary.md`.

`isAdmin`/`profile` ainda não puderam ser exercitados contra um Supabase real (I-B1 segue
sem migration aplicada) — cobertos por mocks no teste unitário. Validação end-to-end fica
pendente junto com I-B1.
