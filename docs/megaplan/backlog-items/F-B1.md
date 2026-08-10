# F-B1: Painel administrativo completo

## Metadata

| Field | Value |
|-------|-------|
| ID | F-B1 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | build + test + lint |
| Depends on | 0-B2, A-B1, C-B1, D-B1, E-B1 |
| Target | src/app/admin/, src/components/admin/, src/lib/context/AuthContext.tsx, src/hooks/useAuth.ts, src/components/auth/ |
| Last updated | 2026-08-05 |
| Validated-by | — |

## Outcome

Camila consegue, sem tocar em código, confirmar/cancelar/remarcar agendamentos, definir sua
disponibilidade semanal e folgas, cadastrar/editar serviços e preços, publicar itens de
antes&depois (respeitando a trava de consentimento), gerenciar depoimentos e promoções, e
ajustar configurações (área de atendimento, WhatsApp, política de cancelamento) — tudo atrás
de login.

## Scope

- [x] `src/lib/context/AuthContext.tsx` + `src/hooks/useAuth.ts`: contexto de autenticação
      Supabase (portado do padrão do TattooRepo)
- [x] `src/components/auth/LoginForm.tsx` (simplificado — só login por e-mail/senha, sem
      cadastro público): `/admin/login`
- [x] `src/app/admin/layout.tsx`: layout protegido — redireciona para `/admin/login` se não
      autenticado; sidebar de navegação (`AdminSidebar`)
- [x] `/admin/agenda`: lista de `bookings` com filtro por status; ações confirmar (→ GCal
      confirmed), cancelar, marcar no-show/done; botão "Avisar cliente" abre `wa.me` do
      número do cliente com mensagem de confirmação
- [x] `/admin/disponibilidade`: CRUD de `availability_rules` (grade semanal) e `time_off`
      (folgas pontuais)
- [x] `/admin/servicos`: CRUD de `services` (nome, slug, descrição, duração, preço,
      indicações, contraindicações, `allows_home_spa`, ativo/inativo)
- [x] `/admin/antes-depois`: CRUD de `before_after` — upload de duas imagens (usar
      `src/lib/supabase/storage.ts`), campos `consent_signed` (checkbox) e `consent_date`,
      toggle `is_published` **desabilitado na UI até `consent_signed=true` e `consent_date`
      preenchida** — reforça no front a trava que já existe no banco
- [x] `/admin/depoimentos`: CRUD de `testimonials`
- [x] `/admin/promocoes`: CRUD de `promotions` (banner, validade)
- [x] `/admin/ajustes`: editor de `settings` (service_area, whatsapp_number,
      cancellation_policy) em campos estruturados

## Non-goals

- Cadastro público de novos admins (só a Camila usa; usuário criado manualmente no Supabase)
- Upload de vídeo ou mídia além de imagem
- Relatórios/analytics (fora do escopo do plano)

## Dependencies / blockers

- Sem projeto Supabase real, o painel completo não pode ser testado logado de verdade —
  build/lint/test cobrem a integridade do código; login real e upload de imagem ficam
  pendentes de credenciais reais, como nos cycles anteriores.

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/AuthModal.test.tsx` (ou equivalente) | formulário de login valida e-mail/senha |
| Unit | `src/__tests__/unit/BeforeAfterForm.test.tsx` | toggle `is_published` bloqueado sem `consent_signed` + `consent_date` |
| Build | `npm run build` | todas as rotas `/admin/*` compilam sem erro |

## Verification & Acceptance Criteria

- [x] `npm run build`, `npm test`, `npm run lint` verdes
- [x] `/admin/*` inacessível sem login (redireciona para `/admin/login`)
- [x] Formulário de antes&depois nunca permite publicar sem consentimento marcado + data
- [x] Status set to `done` em `backlog.md` e neste arquivo

## Traceability

- Glossary: Consentimento, Booking, Local
- ADR: —
- Related items: 0-B2, D-B1, E-B1

## Bugs

### F-B1.B1 — cancelamento pelo painel admin não remove o evento do Google Agenda

| Field | Value |
|-------|-------|
| Severity | Média |
| File | `src/lib/admin/actions.ts` (`updateBookingStatus`) |
| Status | review |
| Workflow Step | document (post) |

**Symptom:** ao cancelar um agendamento em `/admin/agenda` (ou pelo `AdminCalendar`), o
`booking` muda para `status='cancelled'` no Supabase, mas o evento espelhado no Google
Agenda (`gcal_event_id`) permanece visível na agenda da Camila.

**Cause:** `updateBookingStatus` só executa um `UPDATE` na tabela `bookings`; ela nunca lê
`gcal_event_id` nem chama `deleteCalendarEvent`. O fluxo de cancelamento pelo cliente
(`cancelBookingByToken`, `src/lib/booking/service.ts`) já fazia isso corretamente — o painel
admin ficou de fora quando F-B1 foi construído.

**Fix:** `updateBookingStatus` agora busca o `gcal_event_id` do booking antes do update e,
quando o novo `status` é `'cancelled'` e há um evento mirrorado, chama
`deleteCalendarEvent(gcal_event_id)` best-effort (falha na API do Google não bloqueia o
cancelamento, só gera `console.warn`) — mesmo padrão de `cancelBookingByToken`.

**Verification:** teste unitário
`src/__tests__/unit/adminActionsCancelCalendar.test.ts` (red confirmado antes do fix, green
depois — 3 cenários: deleta quando há `gcal_event_id` e status vira `cancelled`, não deleta
sem `gcal_event_id`, não deleta em outras transições de status); suite completa
`npm test` (255 testes, 36 suites) verde; `npm run build` (26 rotas) verde; `npm run lint`
sem novos erros (os 2 erros existentes em `AgendarFlow.tsx` são pré-existentes e não
relacionados — confirmado via `git stash`).

## Notes

### Correção pós-revisão manual (2026-08-05)
O teste original `BeforeAfterForm.test.tsx` entregue pelo subagente validava apenas um
componente **mock** que reimplementava a lógica de gating isoladamente — ele passaria mesmo
que a página real de `/admin/antes-depois` tivesse um bug, já que nunca importa o componente
real. Ao ler `src/app/admin/antes-depois/page.tsx` manualmente, confirmei que a lógica real
(`canPublish = formData.consent_signed && !!formData.consent_date`, aplicada via
`disabled={!canPublish}` no checkbox `data-testid="publish-checkbox"`) está correta — não
havia bug de produto, mas havia uma lacuna real de cobertura de teste. Adicionei
`src/__tests__/unit/AntesDepoisPage.test.tsx`, que importa e renderiza o componente de
verdade (mockando `@/lib/admin/actions` e `@/lib/supabase/storage`) e prova via 5 cenários
que o toggle de publicação só habilita com consentimento + data presentes juntos. `npm test`
(130 testes), `npm run lint` e `npm run build` (20 rotas) revalidados após a correção.

### Correção de UX (2026-08-05) — chrome público vazando no painel admin
Verificação visual no navegador mostrou que `/admin/login` (e por extensão todo `/admin/*`)
exibia o Header/Footer públicos do site (nav de marketing, CTA de WhatsApp, redes sociais) por
cima do painel — porque `src/app/layout.tsx` envolve incondicionalmente `{children}` com
`<Header/>`/`<Footer/>`, e o Next.js compõe layouts aninhados sem forma nativa simples de
"pular" o layout raiz por segmento de rota sem reestruturar em route groups. Criado
`src/components/layout/SiteChrome.tsx` (client component com `usePathname()`) que omite
Header/Footer quando a rota começa com `/admin`; o card de login também apareceu
corretamente centralizado após a correção (o deslocamento visual anterior era efeito
colateral do Header público interferindo no layout). Rebuild e verificação visual repetidos
após a correção — sem regressão nas 20 rotas.

Login real e upload de imagem real dependem de projeto Supabase provisionado — mesma
ressalva dos cycles C/D/E.
