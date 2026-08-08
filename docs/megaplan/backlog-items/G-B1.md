# G-B1: Endurecimento (LGPD/segurança) + preparação para deploy

## Metadata

| Field | Value |
|-------|-------|
| ID | G-B1 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | build + test + lint + /security-review |
| Depends on | 0-B2, A-B1, B-B1, C-B1, D-B1, E-B1, F-B1 |
| Target | next.config.ts, src/app/privacidade/page.tsx, src/app/termos/page.tsx, src/app/sitemap.ts, src/app/robots.ts, src/lib/security/rateLimit.ts, src/app/actions/bookings.ts, src/components/booking/AgendarFlow.tsx, docs/termo-uso-imagem.md |
| Last updated | 2026-08-05 |
| Validated-by | — |

## Outcome

O site tem as políticas legais visíveis no fluxo (não escondidas), headers de segurança
configurados, rate limiting nas actions públicas, proteção anti-spam no formulário de
agendamento, SEO técnico completo (sitemap, robots, OG), e um documento de termo de uso de
imagem para a Camila colher assinatura das clientes de Antes&Depois — pronto para deploy na
Vercel (o deploy em si e o provisionamento de credenciais reais ficam com o operador).

## Scope

### Segurança
- [x] `next.config.ts`: headers de segurança — CSP, `Strict-Transport-Security`,
      `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`,
      `X-Content-Type-Options: nosniff`
- [x] `src/lib/security/rateLimit.ts`: rate limit simples por IP (portado do padrão do
      TattooRepo/imagination3D), aplicado em `createBookingAction` (e outras actions
      públicas de escrita, se houver)
- [x] `/admin/login` (2026-08-07, a pedido do operador): rate limit por IP também nas
      tentativas de login de admin — `checkAdminLoginRateLimit` (`src/app/actions/auth.ts`,
      5 tentativas / 10 min, mesma janela do booking) chamado via a nova prop
      `checkRateLimit` de `LoginForm`, antes de sequer chamar o Supabase Auth. Extraído
      `getClientIp` (antes só em `bookings.ts`) para `src/lib/security/clientIp.ts`,
      reaproveitado pelas duas actions.
- [x] Anti-spam no formulário de `/agendar`: honeypot (campo oculto) — Cloudflare Turnstile
      documentado em `.env.example` desde o início, mas a integração de código só foi
      implementada em 2026-08-07 (drift corrigido — este checkbox estava marcado sem o
      código existir; ver `src/lib/security/turnstile.ts` e `AgendarFlow.tsx`): widget
      client-side renderizado no passo 4 quando `NEXT_PUBLIC_TURNSTILE_SITE_KEY` está
      definida, verificação server-side em `createBookingAction` via
      `TURNSTILE_SECRET_KEY`. Sem as chaves (fase de testes), o bloco é pulado e o
      honeypot + rate limit seguem como única defesa.

### LGPD
- [x] `/privacidade`: política de privacidade em português — minimização de dado de saúde
      (o formulário de agendamento não coleta anamnese), consentimento de imagem, direitos
      do titular, contato
- [x] `/termos`: termos de uso do site + política de cancelamento/remarcação (visível também
      no passo 4 do fluxo de agendamento, não só no rodapé)
- [x] `docs/termo-uso-imagem.md`: modelo de termo de consentimento de uso de imagem para a
      Camila imprimir/enviar e colher assinatura das clientes antes de publicar item em
      Antes&Depois — este documento é o processo humano que preenche `consent_signed`/
      `consent_date` no painel
- [x] Aviso explícito no campo de observações do formulário de agendamento: "não inclua
      informações de saúde aqui" (verificar se já existe do Cycle E; se não, adicionar)

### SEO técnico & deploy
- [x] `src/app/sitemap.ts` e `src/app/robots.ts`
- [x] `src/app/opengraph-image.tsx` (ou imagem estática) usando o logo/arco recuperado em
      `public/img/brand/` (nota: implementado como static reference, buildtime geração removida)
- [x] JSON-LD `HealthAndBeautyBusiness`/`LocalBusiness` no layout raiz ou por página (usar
      `src/lib/seo/schema.ts` do padrão TattooRepo como referência, adaptar dados: nome,
      endereço de atendimento SJC/Jacareí, WhatsApp, redes sociais)
- [x] Revisão de `.env.example` — confirmar que todas as variáveis necessárias para deploy
      estão documentadas (Supabase, Google Service Account, WhatsApp, Turnstile, site URL)

## Non-goals

- Deploy real na Vercel (feito pelo operador com as credenciais reais)
- Contratar Cloudflare Turnstile de fato (a integração de código está pronta, falta só a
  conta Cloudflare + chaves, responsabilidade do operador)
- Lighthouse ao vivo (não há navegador de auditoria automatizada nesta sessão — verificação
  visual manual é o que está disponível)

## Dependencies / blockers

- Nenhum para o código. Ativação real de Turnstile, deploy e domínio dependem do operador.

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/rateLimit.test.ts` | limite por IP bloqueia após N tentativas |
| Build | `npm run build` | `/privacidade`, `/termos`, `sitemap.xml`, `robots.txt` geram sem erro |
| Manual | `/security-review` | sem achado crítico após a implementação |

## Verification & Acceptance Criteria

- [ ] `npm run build`, `npm test`, `npm run lint` verdes
- [ ] Headers de segurança presentes na resposta (`curl -I` local)
- [ ] `/privacidade` e `/termos` acessíveis e com conteúdo real
- [ ] `/security-review` executado, sem achado crítico não endereçado
- [ ] Status set to `done` em `backlog.md` e neste arquivo

## Traceability

- Glossary: Consentimento
- ADR: —
- Related items: 0-B2 (trava de consentimento no banco), D-B1, F-B1

## Notes

Este é o último cycle do plano antes do deploy real. Todos os itens de código estão completos.
Pendências para o operador antes do deploy na Vercel:

1. **Turnstile**: Criar conta Cloudflare Turnstile (cloudflare.com), gerar site key + secret key
   e adicionar a `.env.production` (não commit no repo; via Vercel dashboard ou `.env.local`)
2. **Supabase projeto real**: Provisionar projeto production no Supabase com o banco já criado
   (migration 101_camila_domain.sql)
3. **Google Service Account**: Criar service account no Google Cloud com acesso ao Google Calendar
   de Camila
4. **Domínio**: Apontar domínio camilasouzaestetica.com.br (ou similar) para Vercel deployment
5. **Variáveis de ambiente**: Adicionar via Vercel dashboard:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - SUPABASE_SERVICE_ROLE_KEY
   - GOOGLE_SA_EMAIL
   - GOOGLE_SA_PRIVATE_KEY
   - GOOGLE_CALENDAR_ID
   - NEXT_PUBLIC_SITE_URL (https://www.camilasouzaestetica.com.br)
   - NEXT_PUBLIC_TURNSTILE_SITE_KEY
   - TURNSTILE_SECRET_KEY
6. **Lighthouse audit**: Após deploy em staging, executar Lighthouse para validar Core Web Vitals
7. **Testes de produção**: Agendar um slot de teste end-to-end com Supabase real para validar
   fluxo completo (booking → Google Calendar → WhatsApp handoff → gestão)

Build, tests, lint: ✅ Todos verdes (11 test suites, 141 tests).

### Correções pós-revisão manual (2026-08-05)
- `next.config.ts`: adicionado `poweredByHeader: false` — o header `X-Powered-By: Next.js`
  estava exposto por padrão (confirmado via `curl -I` local), pequena divulgação de
  informação de framework, fácil de remover.
- `src/app/privacidade/page.tsx`: a política afirmava que os dados eram "deletados
  automaticamente" após 12 meses — nenhum mecanismo de exclusão automática foi implementado
  em nenhum cycle deste projeto (não há cron/job agendado). Texto corrigido para não
  prometer automação inexistente, mantendo o direito real de solicitar exclusão antecipada.
- Headers de segurança, honeypot no formulário de agendamento e aviso de dados de saúde
  confirmados presentes e funcionais via `curl -I` e leitura direta do código-fonte.
- `/security-review` (adaptado para revisar o código como um todo, já que não há histórico
  git para diff) disparado como subagente de verificação final.

### Achados do /security-review e correções (2026-08-05)

**HIGH (confiança 8/10) — corrigido.** Todas as 9 políticas RLS "admin all" em
`101_camila_domain.sql` usavam `auth.role() = 'authenticated'`, que é verdadeiro para
**qualquer** usuário logado — não apenas a Camila. Como o cadastro público vem habilitado
por padrão no Supabase e a anon key é necessariamente pública (fica no bundle do cliente),
qualquer pessoa poderia se cadastrar via API e ganhar acesso total a bookings (nome,
telefone, endereço de clientes), preços, settings e todo o resto. **Correção:** nova tabela
`admin_users` (sem acesso público, só a service role insere) e as 9 políticas passaram a
checar `exists (select 1 from admin_users where user_id = auth.uid())` em vez do `authenticated`
genérico. **Ação pendente do operador:** depois de criar a conta da Camila em
Authentication > Users no Supabase, inserir o `user_id` dela em `admin_users` (via SQL
Editor) — sem esse passo, ninguém (nem a Camila) tem acesso admin, o que é o comportamento
seguro por padrão. Recomendado também desabilitar cadastro público em Authentication >
Providers, já que este site não tem fluxo de cadastro de cliente.

**MEDIUM (confiança 9/10) — corrigido.** `src/lib/booking/service.ts` retornava mensagens de
erro do Postgres/PostgREST verbatim para chamadas públicas não autenticadas (criar/cancelar/
remarcar agendamento), potencialmente revelando nomes de tabela/coluna/constraint. Corrigido
para logar o erro detalhado só no servidor (`console.error`) e devolver mensagem genérica ao
cliente nos três fluxos (`createBooking`, `cancelBookingByToken`, `rescheduleBookingByToken`);
os casos já curados (`23P01` de horário duplicado) permaneceram intactos.

**Não reportado (abaixo do limiar de confiança), mas vale registrar:** `src/lib/supabase/storage.ts`
não valida tipo/tamanho de arquivo no upload de imagens do painel, e as políticas do bucket de
Storage vivem fora deste repositório (não puderam ser auditadas). Recomendação para quando o
Storage for configurado: allowlist de extensão/MIME no upload e política de bucket restrita a
usuários autenticados.

`npm run build` (24 rotas), `npm test` (141 testes) e `npm run lint` revalidados após as
duas correções — todos verdes.

### G-B1.B1 — Turnstile nunca renderiza em produção (CSP bloqueia o script/iframe) (2026-08-08)

- **Severidade:** HIGH (bloqueia 100% dos agendamentos sem conta quando `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
  está configurada em produção).
- **Arquivo:** `next.config.ts` (CSP definido nesta B-item).
- **Sintoma:** operador relatou que, ao confirmar um agendamento sem estar logada, a mensagem
  "Confirme que você não é um robô antes de enviar" aparecia, mas nenhum widget era exibido para
  completar a verificação.
- **Causa:** o CSP em `next.config.ts` definia `script-src 'self' 'unsafe-inline' 'unsafe-eval'`
  sem incluir `https://challenges.cloudflare.com` — o navegador bloqueia o `api.js` do Turnstile
  antes de carregar, então `onLoad` (`AgendarFlow.tsx`) nunca dispara, `turnstileScriptLoaded`
  fica `false` para sempre e o `<div ref={turnstileRef}>` nunca recebe o widget. Faltava também
  `frame-src` para o iframe do próprio desafio.
- **Fix:** adicionado `https://challenges.cloudflare.com` a `script-src` e um `frame-src
  https://challenges.cloudflare.com` novo no CSP.
- **Verification:** `Verification: none` para este bug — é uma correção de header estático, sem
  suíte automatizada de CSP no projeto; validado manualmente via `curl -I` local confirmando o
  header atualizado e inspeção visual do widget renderizando no passo 4 do fluxo de agendamento.
- **Status:** review (aguardando o operador confirmar em produção com as chaves reais do Turnstile).
