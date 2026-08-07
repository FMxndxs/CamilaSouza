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
- [x] Teste manual (pós-provisionamento Supabase, 2026-08-07): confirmado bug (I-B5.B1,
      abaixo) e corrigido — depois do fix, admin real acessa `/admin/agenda` normalmente.
- [x] Lint/typecheck limpos
- [x] Documentação (glossário) atualizada
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)

## Traceability

- Glossary: [[Administrador (admin)]]
- ADR: —
- Related items: I-B1, I-B2

## Bugs

### I-B5.B1 — admin real sempre redirecionado para "/" (RLS bloqueia a própria linha)
- **Severidade:** bloqueante
- **Arquivo:** `docs/database/migrations/101_camila_domain.sql` (policy de `admin_users`),
  consumida por `src/middleware.ts`
- **Sintoma:** login de admin com credenciais corretas em `/admin/login` sempre redireciona
  para `/` — nunca entra no painel. Reproduzido com script de diagnóstico: logado como o
  próprio admin (via anon key), `select user_id from admin_users where user_id = auth.uid()`
  retorna vazio.
- **Causa:** a policy `"no public access to admin_users" on admin_users for all using
  (false)` bloqueia SELECT para QUALQUER role, inclusive o próprio dono da linha. O
  middleware consulta `admin_users` usando a anon key com a sessão do usuário (não a
  service role, que é a única role com bypass de RLS) — então `adminRow` é sempre `null`,
  mesmo para um admin real. Item já previa isso como risco não testado ("Teste manual...
  pendente até I-B1 ser aplicado a um projeto real").
- **Fix:** nova policy `create policy "own admin row select" on admin_users for select
  using (auth.uid() = user_id);` — permite ler somente a própria linha; escrita continua
  bloqueada para todos exceto service role. Renomeada a policy antiga para
  `"no public write to admin_users"` (mesma condição `using (false)`, nome só reflete que
  agora coexiste com a de select).
- **Verificação:** reproduzido o bug e a correção com script de diagnóstico simulando a
  query do middleware via `signInWithPassword` + anon key. SQL de correção aplicado
  manualmente pelo operador no SQL Editor (idêntico ao que passou a estar em
  `101_camila_domain.sql`, que já roda em bases novas a partir de agora).
- **Status:** review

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
