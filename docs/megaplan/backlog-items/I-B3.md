# I-B3: UI de cadastro/login (portada de imagination3D, re-estilizada)

## Metadata

| Field | Value |
|-------|-------|
| ID | I-B3 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | I-B2 |
| Target | src/components/auth/SignupForm.tsx, src/components/auth/ForgotPasswordForm.tsx, src/components/auth/AuthModal.tsx, src/components/auth/AuthModalProvider.tsx, src/components/ui/Modal.tsx, src/lib/store/authModalStore.ts, src/lib/utils/authErrors.ts, src/lib/utils/phoneMask.ts, src/lib/validations/auth.ts |
| Last updated | 2026-08-06 |
| Validated-by | — |

## Outcome

Uma visitante consegue criar conta (nome, sobrenome, telefone, e-mail, senha), entrar,
recuperar senha e ver mensagens de erro em português — tudo num modal com a identidade
visual "Refúgio" do site, sem sair da página em que estava.

## Scope

- [x] Portar de `FMxndxs/imagination3D`: `SignupForm`, `ForgotPasswordForm`, `AuthModal`,
      `AuthModalProvider`, `authModalStore` (zustand), `authErrors.ts` — mais `Modal.tsx`
      (não existia no projeto; necessário para o `AuthModal`) e `phoneMask.ts`
- [x] Estender `src/lib/validations/auth.ts` com `signupSchema` (first_name, last_name,
      phone no formato `(11) 98765-4321`, email + email_confirm, password + password_confirm)
      e `forgotPasswordSchema` — mesmo padrão de `loginSchema` já existente
- [x] Re-estilizar todo o pacote na paleta Refúgio: inputs `border-sand-200` /
      `focus:ring-caramel-500` (não `sage-200`/`caramel-600`, que não existem no tema — bug
      do `LoginForm` atual corrigido de passagem), botões pill `bg-sage-600`
- [x] Tratar retorno `EMAIL_NOT_CONFIRMED` do `signUp` (I-B2) exibindo "verifique seu e-mail
      para confirmar o cadastro" em vez de fechar o modal

## Non-goals

- Página dedicada de troca de senha (só o disparo de reset por e-mail neste item)
- Login social/OAuth

## Dependencies / blockers

- I-B2 (contexto precisa expor `signUp`/`resetPassword` antes desta UI existir)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/authValidation.test.ts` | signupSchema/forgotPasswordSchema: happy path + telefone inválido + emails/senhas não coincidentes |
| Unit | `src/__tests__/unit/phoneMask.test.ts` | máscara progressiva, corte em 11 dígitos, remove não-dígitos |
| Unit | `src/__tests__/unit/authErrors.test.ts` | mapeamento de erros conhecidos + fallback genérico |
| Unit | `src/__tests__/unit/authModalStore.test.ts` | openModal/closeModal/pendingAction |
| Unit | `src/__tests__/unit/AuthModal.test.tsx` | alterna entre login/cadastro/esqueci-senha; mostra aviso de EMAIL_NOT_CONFIRMED |

## Verification & Acceptance Criteria

- [x] Testes unitários passam (18 novos; suíte completa: 185/185)
- [x] Nenhuma classe Tailwind inexistente no tema (`sage-200`, `caramel-600` etc.)
- [x] Lint/typecheck limpos
- [x] Documentação (glossário) atualizada
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)

## Traceability

- Glossary: [[Conta (customer account)]], [[Confirmação de e-mail]]
- ADR: —
- Related items: I-B2, I-B4

## Notes

Fonte: `github.com/FMxndxs/imagination3D` — mesma stack (Supabase Auth via `@supabase/ssr`,
react-hook-form + zod, Tailwind). Portou-se estrutura/lógica, não o visual (paleta e
tipografia diferentes).

Desvio do escopo original: a animação de abertura usa `motion`/`AnimatePresence` direto no
novo `Modal.tsx` (mesmo padrão de `src/components/ui/Lightbox.tsx`), não
`MotionPrimitives`/`LayerReveal` — `LayerReveal` é para reveal em scroll (`useInView`), que
não se aplica a um modal fora do fluxo normal de rolagem.

Bug real encontrado e corrigido durante o port: `AnimatePresence mode="wait"` trava a troca
de conteúdo entre abas em jsdom (o exit-then-enter depende de `onExitComplete`, que não
dispara sem animação real) — removido, seguindo o mesmo padrão sem `mode="wait"` já usado em
`Lightbox.tsx`. Também corrigido: rótulos de aba ("Entrar"/"Cadastro") colidiam com o texto
dos botões de submit — adicionado `aria-label` distinto nas abas.
