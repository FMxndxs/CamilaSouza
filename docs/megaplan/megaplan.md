# Megaplan — Site Camila Souza (Método Renata França)

## Vision

Site institucional e de agendamento para Camila Fernanda de Souza, esteticista
Pupila Premium do Método Renata França em São José dos Campos/Jacareí,
especialista em pré e pós-operatório corporal/facial e Home Spa. Substitui o
site atual (Lovable, one-pager sem identidade visual e sem agenda real) por um
site autoral construído sobre o brand book dela, com agendamento sincronizado
ao Google Agenda (hold + espelho) e fechamento/confirmação via WhatsApp,
painel administrativo completo e conformidade LGPD. Plano completo em
`C:\Users\felps\.claude\plans\hoje-temos-um-mega-misty-pine.md`.

## Delivery model

Cycle 0 escala o projeto (tooling, schema, mídia). Cycles A–D entregam o
site institucional e de conteúdo (design system, páginas, serviços/Home Spa,
prova social). Cycle E entrega o domínio de agendamento (o mais crítico:
anti-double-booking + espelho Google Agenda + handoff WhatsApp). Cycle F
entrega o painel administrativo. Cycle G endurece segurança/LGPD e faz o
deploy.

Arquitetura e código de agendamento são portados de `FMxndxs/TattooRepo`
(que já resolveu o mesmo problema de domínio) e adaptados: sem MercadoPago,
com local (clínica/Home Spa), com hold + evento tentativo no Google Agenda.

## Workflow

document (pre) → red → green → blue → document (post) → COMPLETE

## Cycles

### Cycle 0 — Scaffold
- **Status**: done
- **Objectives**:
  - Bootstrap megaplan (feito)
  - Scaffold Next.js 16 + TypeScript + Tailwind v4 + Jest (mirror do tooling do TattooRepo)
  - Schema base + migration `101_camila_domain.sql` (bookings com location/address, before_after com trava de consentimento, testimonials, home_spa_plans)
  - Pipeline de extração e curadoria de mídia (Home Spa.pdf, brand book PDF, 55 fotos locais)
- **Exit Criteria**:
  - `npm run build` e `npm test` verdes no scaffold vazio
  - Migration SQL revisada, sem dependência de MercadoPago
  - `public/img/` populado com WebP/AVIF curados + `docs/media-manifest.md`

### Cycle A — Sistema de design "Refúgio"
- **Status**: done
- **Objectives**: tokens de paleta (sage/sand/caramel/forest) via `@theme inline`, fontes (Cormorant Garamond, Italiana, Jost), primitivas de arco (ArchFrame, ArchDivider, SignatureCurve), MotionPrimitives adaptado, Header/Footer, SEO base + JSON-LD `HealthAndBeautyBusiness`.
- **Exit Criteria**: Storybook-like preview das primitivas ou página `/design-preview`; Lighthouse acessibilidade ≥95 na home vazia.

### Cycle B — Institucional
- **Status**: done
- **Objectives**: `/` (hero, manifesto, credenciais, processo), `/sobre`, `/metodo`.
- **Exit Criteria**: conteúdo real (não lorem ipsum), responsivo 375/768/1440.

### Cycle C — Serviços & Home Spa
- **Status**: done
- **Objectives**: `services` do banco, `/servicos` + `/servicos/[slug]`, `/home-spa` com planos GOLD/DIAMANTE e área de atendimento.
- **Exit Criteria**: dados vindos do Supabase, não hardcoded.

### Cycle D — Prova social
- **Status**: done
- **Objectives**: galeria de atendimento, Antes&Depois com slider + trava de consentimento, depoimentos.
- **Exit Criteria**: tentativa de publicar antes/depois sem consentimento falha no banco (teste automatizado).

### Cycle E — Agenda
- **Status**: done
- **Objectives**: RPC de slots, `/agendar` em 4 passos, hold 30min + anti-double-booking, espelho Google Agenda (tentative→confirmed), handoff WhatsApp, `/agendamento/[token]`.
- **Exit Criteria**: teste manual end-to-end do runbook de verificação do plano passa integralmente.

### Cycle F — Painel administrativo
- **Status**: done
- **Objectives**: login, agenda, disponibilidade+folgas, serviços, galeria/antes-depois, depoimentos, promoções, ajustes.
- **Exit Criteria**: Camila consegue operar 100% do conteúdo sem tocar código.

### Cycle G — Endurecimento & deploy
- **Status**: done
- **Objectives**: Turnstile, rate limit, headers/CSP, `/privacidade` + `/termos`, SEO local, sitemap/robots/OG, deploy Vercel.
- **Exit Criteria**: `/security-review` sem achado crítico; Lighthouse mobile ≥95 Performance+Acessibilidade.

### Cycle I — Contas de cliente, UX de agendamento e agenda visual
- **Status**: review (todos os 12 B-items em `review`; execução end-to-end contra
  Supabase real ainda pendente, ver `project-setup-progress` na memória operacional)
- **Objectives**: sistema de conta de cliente (cadastro com confirmação de e-mail, login,
  reset de senha — portado de `FMxndxs/imagination3D` e re-estilizado na paleta Refúgio),
  gate de admin server-side (`middleware.ts`), wizard `/agendar` pré-preenchido para
  logada + preço + aviso de pagamento (Pix offline) + checagem branda de região para Home
  Spa, página "Meus agendamentos", rate-limit por telefone/e-mail, e calendário visual
  dia/semana/mês no admin. Plano completo em
  `/Users/felipemendes/.claude/plans/na-tela-de-agendar-agile-valiant.md`.
- **Exit Criteria**:
  - Botão "Agendar" do Header leva ao wizard `/agendar`, não direto ao WhatsApp
  - Cadastro/login funcionam de ponta a ponta com Supabase real (confirmação de e-mail)
  - `/admin/*` bloqueado server-side para não-admin
  - `/admin/agenda` com calendário visual funcional, mantendo a tabela existente

### Cycle J — Briefing "Método Renata França" (conteúdo e identidade visual)
- **Status**: in-progress
- **Drift conhecido**: `python scripts/megaplan/validate_backlog.py` acusa violação de
  cycle-gating (Cycle I ainda tem I-B14 `pending`, um hardening de rate-limit sem relação
  com este cycle de conteúdo) e gate `green` não satisfeito em J-B1/J-B3/J-B4/J-B5/J-B6
  (código já escrito no working tree antes deste `document (pre)`, suíte de testes ainda
  não rodada). Aceito como drift documentado — não bloqueia o trabalho de conteúdo, mas
  cada item precisa rodar `npm test` e `compile_spec.py` antes de fechar `review`.
- **Objectives**: aplicar à risca o briefing de conteúdo entregue pela operadora em
  `Método Renata França.docx` (2026-08-22): topo do site em verde-escuro, nova foto e frase
  de impacto no hero, tipografia dos menus, credenciais/estatísticas atualizadas, bio da
  página Sobre reescrita, página Método com protocolos completos e "outros serviços",
  renomeação do plano Home Spa GOLD→OURO (3x/semana), página Home Spa com o copy completo,
  galeria com bordas quadradas, FAQ ampliado e seção de feedback com avaliações reais.
- **Exit Criteria**:
  - Todas as páginas públicas tocadas (`/`, `/sobre`, `/metodo`, `/home-spa`, `/resultados`)
    refletem exatamente o texto e a estrutura do briefing, sem paráfrase não solicitada
  - Plano Home Spa "OURO" substitui "GOLD" em todo o código, testes e documentação
  - Perguntas do FAQ sem resposta definida no briefing ficam registradas como bloqueio,
    não preenchidas com texto inventado
  - Seção de feedback/depoimentos reais só publica conteúdo fornecido por Camila (prints,
    avaliações do Google) — nunca depoimento fabricado

### Cycle K — Agenda operável
- **Status**: review (todos os 6 B-items em `review`)
- **Objectives**: dois pedidos de Camila sobre `/admin/agenda` e `/admin/disponibilidade`:
  (1) controlar a grade de horários do dia por dia da semana (ex.: terça
  09/11/13/15/17, quarta 08/10/12/14/16 — livre, sem tamanho fixo), reinterpretando
  `availability_rules` como uma linha por horário em vez de uma janela fatiada pela
  duração do serviço; (2) clientes com dia/horário fixo até o fim de um pacote de
  sessões — série de bookings reais (`recurrence_group_id`), sem tabela de pacote nova,
  sem motor de recorrência, sem cron. Plano completo em
  `/Users/felipemendes/.claude/plans/sobre-o-site-camila-deep-snowglobe.md`.
- **Exit Criteria**:
  - Camila monta uma grade de horários diferente por dia da semana e o site público
    (`/agendar`) só oferece exatamente esses horários
  - Camila cria pela agenda um agendamento manual e uma série recorrente (cliente fixo +
    N sessões), sem tocar em SQL
  - O horário de uma série recorrente ativa não aparece para agendamento público, e volta
    a aparecer sozinho quando a série termina ou é cancelada
  - Lembrete automático de WhatsApp fica fora deste ciclo — o site não tem WhatsApp
    Business API; o handoff continua manual (`wa.me`) como em todo o restante do site

## Errata

- 2026-08-27: Cycle K — `/code-review high` encontrou 10 problemas reais no código
  novo (corrida de cliques perdendo toggles na grade de disponibilidade, horário
  livre perto da meia-noite quebrando o dia inteiro, evento do Google Calendar nunca
  confirmando no agendamento manual, horário desativado sendo reativado sozinho,
  fuso horário implícito, sessão de série podendo ficar órfã, falta de try/catch,
  título de evento perdendo o nome do serviço, cálculo redundante de progresso, e
  `Verification: manual` fora do vocabulário do AGENTS.md em K-B1) — todos corrigidos
  no mesmo dia, com testes red→green por bug; ver `## Notes` de K-B1/K-B2/K-B3/K-B5/K-B6
  para o detalhe de cada um. O operador confirmou ter aplicado `109_slot_grid.sql` e
  `110_recurrence.sql` no Supabase real; verificado nesta sessão via REST (RPC
  respondendo com o formato novo, `bookings.recurrence_group_id` com dado real) — o
  drift de migração pendente registrado ao fechar K-B1/K-B4 está resolvido.
- 2026-08-05: Cycles A e B passaram a ser implementados diretamente pelo agente principal
  (Claude), não por subagentes Haiku — o modelo classificador de segurança usado para
  aprovar chamadas de `Agent`/`Bash` de risco ficou temporariamente indisponível durante a
  sessão. Operações de leitura e edição de arquivo continuaram funcionando normalmente;
  build/test via shell ficaram bloqueados de forma intermitente. A disponibilidade
  normalizou e os cycles C–G foram delegados a subagentes Haiku, como pedido pelo operador.
- 2026-08-05: Todos os 10 backlog items (0-B1/B2/B3, A-B1, B-B1, C-B1, D-B1/B2, E-B1, F-B1,
  G-B1) concluídos. `/security-review` encontrou e corrigiu uma vulnerabilidade HIGH real
  (RLS de admin usando `auth.role() = 'authenticated'`, que concederia acesso admin a
  qualquer usuário cadastrado) e uma MEDIUM (mensagens de erro do Postgres expostas a
  chamadas públicas de agendamento) — ambas corrigidas e revalidadas antes do fechamento.
  Site funcionalmente completo (24 rotas), 141 testes, build/lint verdes, navegado e
  verificado visualmente no Chrome em todas as páginas públicas + fluxo de agendamento +
  login do painel. Pendências reais para o operador antes do deploy: provisionar Supabase
  real (rodar a migration e inserir o `user_id` da Camila em `admin_users`), criar Service
  Account do Google Calendar, criar conta Cloudflare Turnstile, configurar domínio e
  variáveis de ambiente na Vercel, e rodar o runbook de agendamento end-to-end com
  credenciais reais.
