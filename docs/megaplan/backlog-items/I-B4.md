# I-B4: `UserMenu` no Header + corrigir botão "Agendar"

## Metadata

| Field | Value |
|-------|-------|
| ID | I-B4 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | I-B3 |
| Target | src/components/layout/Header.tsx, src/components/layout/UserMenu.tsx, src/components/layout/SiteChrome.tsx |
| Last updated | 2026-08-06 |
| Validated-by | — |

## Outcome

Ao clicar em "Agendar" no cabeçalho, a visitante vai para o wizard `/agendar` (não direto
pro WhatsApp); logada, ela vê seu nome e um menu (Meus agendamentos, Sair) em vez do botão
de entrar.

## Scope

- [x] `Header.tsx`: trocar o `href` do CTA de `WHATSAPP_URL` para `/agendar`
- [x] `UserMenu.tsx` (novo): deslogado → botão "Entrar / Criar conta" que abre o `AuthModal`
      (I-B3); logado → nome + dropdown (Meus agendamentos → I-B9, Sair)
- [x] `UserMenu.tsx` (2026-08-07, a pedido do operador, padrão do imagination3D): dropdown
      logado ganha link "Painel admin" → `/admin` quando `useAuth().isAdmin` é `true`
      (dropdown já mostra "Meus agendamentos"/"Sair" só pra logados; este item some pra
      quem não é admin). Objetivo: dar um caminho descoberto pro painel em vez de depender
      de saber/digitar `/admin/login` — a rota e o gate de `src/middleware.ts` (I-B5)
      continuam sendo o enforcement real, o link é só descoberta de UI.
- [x] `SiteChrome.tsx` (em vez de `layout.tsx` diretamente — é o client component que já
      decide o chrome público vs. admin): envolve as páginas públicas em `AuthProvider` +
      monta `AuthModalProvider` uma vez

## Non-goals

- Não remove o CTA de WhatsApp de outras páginas (`Footer`, `/contato` etc.) — só o do
  Header, que é o ponto de entrada do agendamento

## Dependencies / blockers

- I-B3 (precisa do `AuthModal` para o menu deslogado abrir)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/Header.test.tsx` | CTA "Agendar" aponta para `/agendar`; `UserMenu` alterna estado logado/deslogado |

## Verification & Acceptance Criteria

- [x] Teste unitário passa (3 novos; suíte completa: 188/188)
- [ ] Navegação manual confirma: clique em "Agendar" cai no wizard, não no WhatsApp —
      pendente, servidor dev não estava ativo nesta sessão para verificação visual (ver Notes)
- [x] Lint/typecheck limpos
- [x] Documentação (glossário) atualizada
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)

## Traceability

- Glossary: [[Conta (customer account)]]
- ADR: —
- Related items: I-B3, I-B9

## Notes

Esta é a correção direta do sintoma relatado pelo operador ("na tela de agendar, está
redirecionando direto para o whatsapp") — a causa raiz era o link do Header, não o wizard
`/agendar` em si (que já existe e funciona).

**Drift:** verificação manual no navegador (clicar em "Agendar" e observar a navegação)
ainda não foi feita nesta sessão — o `npm run dev` que estava ativo no início da sessão
parou (não iniciado por este agente) e não foi religado para não interferir em outro
processo do operador. Cobertura por teste unitário é forte (asserção direta do `href`), mas
o runbook de verificação end-to-end do Cycle I deve incluir este clique manualmente.
