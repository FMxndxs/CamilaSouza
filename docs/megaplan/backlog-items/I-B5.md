# I-B5: Gate de admin server-side (`src/middleware.ts`)

## Metadata

| Field | Value |
|-------|-------|
| ID | I-B5 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | I-B1 |
| Target | src/middleware.ts |
| Last updated | 2026-08-06 |
| Validated-by | — |

## Outcome

Uma cliente logada mas não-admin, tentando acessar `/admin/*` diretamente pela URL, é
redirecionada antes de qualquer render — o gate deixa de depender só do `useEffect`
client-side do `AdminLayout`.

## Scope

- [x] `src/middleware.ts` (novo): usa `createServerClient` de `@supabase/ssr`,
      `supabase.auth.getUser()` (nunca `getSession()`), checa `path.startsWith('/admin')`
- [x] `/admin/login` fica de fora do gate — **desvio do plano original**: em vez de assumir
      que o login de admin passaria a ser via `AuthModal` comum (como no repo de
      referência), a página `/admin/login` deste projeto continua existindo e funcionando
      (ver Notes); o middleware apenas a exclui do bloqueio
- [x] Não logado em qualquer outra rota `/admin/*` → redireciona para `/`
- [x] Logado mas sem linha em `admin_users` para `user.id` → redireciona para `/`
- [x] `matcher` exclui assets estáticos, como no padrão de referência

## Non-goals

- Não migra a checagem de admin para `profiles.is_admin` (fica em `admin_users`, a mesma
  whitelist usada pelas RLS desde Cycle F — ver I-B2)
- Não remove `src/app/admin/login/page.tsx` nem o gate client-side existente em
  `AdminLayout` — o middleware é uma camada adicional, não substitui a RLS

## Dependencies / blockers

- I-B1 (a query de `admin_users` já existe desde Cycle F; nenhuma tabela nova é necessária
  para este item, mas ele é sequenciado depois de I-B1 por convenção de cycle)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/middleware.test.ts` | não-logado em `/admin/agenda` → redirect `/`; logado sem `admin_users` → redirect `/`; logado com `admin_users` → passa |

## Verification & Acceptance Criteria

- [x] Testes unitários passam (5 novos, `@jest-environment node` por usar `NextRequest`;
      suíte completa: 193/193)
- [ ] Teste manual (pós-provisionamento Supabase): usuário comum logado não acessa
      `/admin/agenda` mesmo digitando a URL — pendente até I-B1 ser aplicado a um projeto real
- [x] Lint/typecheck limpos
- [x] Documentação (glossário) atualizada
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)

## Traceability

- Glossary: [[Administrador (admin)]]
- ADR: —
- Related items: I-B1, I-B2

## Notes

**Segurança — não simplificar.** Fecha uma brecha real: hoje o único gate de `/admin/*` é
um `useEffect` client-side em `src/app/admin/layout.tsx` (facilmente contornável); a RLS do
banco é o enforcement de fato, mas um middleware server-side evita expor a UI do painel
antes do redirect. Porta o padrão de `middleware.ts` de `FMxndxs/imagination3D`, adaptado
para checar `admin_users` em vez de `profiles.is_admin`.

**Drift vs. plano original:** o plano assumia (por analogia ao repo de referência, que
eliminou sua página de login dedicada) que o login de admin passaria a ser só via
`AuthModal`. Na revisão de código deste item, confirmou-se que `/admin/login` e o gate
client-side de `src/app/admin/layout.tsx` continuam intactos e funcionais — removê-los não
era necessário nem foi pedido. O middleware apenas exclui `/admin/login` do bloqueio (para
não travar o próprio fluxo de login) e passa a checar `admin_users` para as demais rotas
`/admin/*`, sem alterar a experiência de login existente.
