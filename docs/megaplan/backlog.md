# Backlog

## Status vocabulary

| Status | Meaning |
|--------|---------|
| `pending` | Defined, not started |
| `in-progress` | Actively being worked on |
| `done` | Delivered; code and docs in place |
| `superseded` | Was delivered but later replaced; kept for traceability |

**Drift:** When an item is `done` but has known issues, document the drift in the item's
Notes section. Don't leave it `in-progress` — mark it `done` and list the drift explicitly.

## Rules

- Every status transition updates both this file and the detail file in the same commit.
- New items are created from `docs/megaplan/backlog-items/_template.md` before any code is written.
- Never create a B-item without a detail file.

## Index

| ID | Title | Status | Owner | Depends on | Detail |
|----|-------|--------|-------|------------|--------|
| 0-B1 | Scaffold Next.js + TypeScript + Tailwind v4 + Jest | review | claude | — | [0-B1.md](backlog-items/0-B1.md) |
| 0-B2 | Database schema — 101_camila_domain.sql | review | claude | — | [0-B2.md](backlog-items/0-B2.md) |
| 0-B3 | Pipeline de extração e curadoria de mídia | review | claude | — | [0-B3.md](backlog-items/0-B3.md) |
| A-B1 | Tokens de design + fontes + primitivas do arco | review | claude | 0-B1, 0-B3 | [A-B1.md](backlog-items/A-B1.md) |
| B-B1 | Páginas institucionais (Home, Sobre, Método, Home Spa, Resultados, Contato) | review | claude | A-B1 | [B-B1.md](backlog-items/B-B1.md) |
| C-B1 | Serviços do banco + página Home Spa dinâmica | review | claude | 0-B2, A-B1, B-B1 | [C-B1.md](backlog-items/C-B1.md) |
| D-B1 | Antes & Depois com trava de consentimento + Depoimentos | review | claude | 0-B2, A-B1, B-B1, C-B1 | [D-B1.md](backlog-items/D-B1.md) |
| D-B2 | Depoimentos reais + refinamento visual (spotlight, magnetismo, hover) | review | claude | D-B1, A-B1 | [D-B2.md](backlog-items/D-B2.md) |
| E-B1 | Fluxo de agendamento — hold + espelho Google Agenda + handoff WhatsApp | review | claude | 0-B2, A-B1, B-B1, C-B1 | [E-B1.md](backlog-items/E-B1.md) |
| F-B1 | Painel administrativo completo | review | claude | 0-B2, A-B1, C-B1, D-B1, E-B1 | [F-B1.md](backlog-items/F-B1.md) |
| G-B1 | Endurecimento (LGPD/segurança) + preparação para deploy | review | claude | 0-B2, A-B1, B-B1, C-B1, D-B1, E-B1, F-B1 | [G-B1.md](backlog-items/G-B1.md) |
| H-B1 | Overhaul criativo e visual (fotos, Home Spa, interatividade) | review | claude | 0-B3, A-B1, B-B1, C-B1, D-B1, D-B2 | [H-B1.md](backlog-items/H-B1.md) |
| I-B1 | Tabela `profiles` + trigger + RLS + `bookings.user_id` | review | claude | — | [I-B1.md](backlog-items/I-B1.md) |
| I-B2 | Estender `AuthContext` — perfil, admin, cadastro, reset de senha | review | claude | I-B1 | [I-B2.md](backlog-items/I-B2.md) |
| I-B3 | UI de cadastro/login (portada de imagination3D, re-estilizada) | review | claude | I-B2 | [I-B3.md](backlog-items/I-B3.md) |
| I-B4 | `UserMenu` no Header + corrigir botão "Agendar" | review | claude | I-B3 | [I-B4.md](backlog-items/I-B4.md) |
| I-B5 | Gate de admin server-side (`src/middleware.ts`) | review | claude | I-B1 | [I-B5.md](backlog-items/I-B5.md) |
| I-B6 | Pré-preencher wizard de agendamento para logada | review | claude | I-B1, I-B2 | [I-B6.md](backlog-items/I-B6.md) |
| I-B7 | Preço no wizard + aviso de confirmação de pagamento | review | claude | I-B6 | [I-B7.md](backlog-items/I-B7.md) |
| I-B8 | Home Spa — checagem branda de região | review | claude | I-B7 | [I-B8.md](backlog-items/I-B8.md) |
| I-B9 | Página "Meus agendamentos" | review | claude | I-B1, I-B2 | [I-B9.md](backlog-items/I-B9.md) |
| I-B10 | Rate-limit por telefone/e-mail no agendamento | review | claude | — | [I-B10.md](backlog-items/I-B10.md) |
| I-B11 | Calendário visual dia/semana/mês no admin | review | claude | — | [I-B11.md](backlog-items/I-B11.md) |
| I-B12 | Corrigir menu mobile renderizado dentro do stacking context do Header | review | claude | — | [I-B12.md](backlog-items/I-B12.md) |
| I-B13 | Escritas de `bookings` via cliente service-role | review | claude | — | [I-B13.md](backlog-items/I-B13.md) |
| I-B14 | Rate-limit distribuído (Upstash Redis) + IP confiável Vercel | pending | claude | — | [I-B14.md](backlog-items/I-B14.md) |
| I-B15 | `requireAdminClient()` nas server actions do painel admin | review | claude | — | [I-B15.md](backlog-items/I-B15.md) |
| I-B16 | Paridade de validação server-side de booking + fix `ZodError` | review | claude | — | [I-B16.md](backlog-items/I-B16.md) |
| I-B17 | Validação de MIME/tamanho no upload de imagens | review | claude | — | [I-B17.md](backlog-items/I-B17.md) |
| I-B18 | Logs de booking sem PII crua + checagem do Turnstile em produção | review | claude | — | [I-B18.md](backlog-items/I-B18.md) |
| I-B19 | Remover SELECT público de `time_off.reason` | review | claude | — | [I-B19.md](backlog-items/I-B19.md) |
| I-B20 | LGPD — encarregado, terceiros completos, plano de incidente | review | claude | — | [I-B20.md](backlog-items/I-B20.md) |
| I-B21 | Tipografia de alto contraste no header e nas superficies de cor | review | claude | A-B1 | [I-B21.md](backlog-items/I-B21.md) |
| I-B22 | Depoimentos do site no banco + aba com visualização e ordem | review | claude | — | [I-B22.md](backlog-items/I-B22.md) |
| I-B23 | Preview de imagem no upload + visualização de itens existentes em Antes & Depois | review | claude | — | [I-B23.md](backlog-items/I-B23.md) |
| I-B24 | Miniatura e estado (ativa/expirada) na aba Promoções | review | claude | — | [I-B24.md](backlog-items/I-B24.md) |
| I-B25 | Seção de Promoções na Home só aparece com promoção ativa | review | claude | — | [I-B25.md](backlog-items/I-B25.md) |
| I-B26 | "Outros procedimentos" como serviços agendáveis (seed) | review | claude | — | [I-B26.md](backlog-items/I-B26.md) |
| I-B27 | Etapa 1 do agendamento — cards de serviço com preço e duração | review | claude | I-B26 | [I-B27.md](backlog-items/I-B27.md) |
| I-B28 | Múltiplos atendimentos num só fluxo de agendamento | review | claude | I-B27 | [I-B28.md](backlog-items/I-B28.md) |
| J-B1 | Header — fundo verde-escuro e tom claro dos controles | review | claude | A-B1 | [J-B1.md](backlog-items/J-B1.md) |
| J-B2 | Tipografia dos links de menu (Header/MobileNav) | pending | claude | A-B1, J-B1 | [J-B2.md](backlog-items/J-B2.md) |
| J-B3 | Hero da Home — foto, frase de impacto e botões | review | claude | A-B1 | [J-B3.md](backlog-items/J-B3.md) |
| J-B4 | CredentialScroll — lista de credenciais do Método | review | claude | A-B1 | [J-B4.md](backlog-items/J-B4.md) |
| J-B5 | StatBand — estatísticas e credenciais atualizadas | review | claude | A-B1 | [J-B5.md](backlog-items/J-B5.md) |
| J-B6 | Sobre — nova foto e bio reescrita | review | claude | A-B1, B-B1 | [J-B6.md](backlog-items/J-B6.md) |
| J-B7 | Método — conteúdo completo da página (técnica, protocolos, Pupila Premium) | review | claude | A-B1, B-B1 | [J-B7.md](backlog-items/J-B7.md) |
| J-B8 | Método — seção "Outros serviços" | review | claude | J-B7 | [J-B8.md](backlog-items/J-B8.md) |
| J-B9 | Plano Home Spa — renomear GOLD→OURO e frequência 3x/semana | review | claude | 0-B2, C-B1 | [J-B9.md](backlog-items/J-B9.md) |
| J-B10 | Home Spa — copy completo da página (benefícios, planos, textos) | review | claude | C-B1, J-B9 | [J-B10.md](backlog-items/J-B10.md) |
| J-B11 | Galeria/Resultados — bordas quadradas e botões laterais renomeados | review | claude | D-B1 | [J-B11.md](backlog-items/J-B11.md) |
| J-B12 | FAQ ampliado com perguntas e respostas do briefing | review | claude | B-B1 | [J-B12.md](backlog-items/J-B12.md) |
| J-B13 | Feedback — avaliações reais do Google e prints de clientes | pending | claude | D-B2 | [J-B13.md](backlog-items/J-B13.md) |
| J-B14 | Home — seção "Seu caminho até o resultado" (processo em 3 passos) | review | claude | A-B1, B-B1 | [J-B14.md](backlog-items/J-B14.md) |
| J-B15 | Depoimentos reais — texto+estrela ou captura de tela do WhatsApp, via admin | review | claude | I-B22 | [J-B15.md](backlog-items/J-B15.md) |
| K-B1 | `availability_rules` como âncora de slot (RPC `get_available_slots`) | review | claude | — | [K-B1.md](backlog-items/K-B1.md) |
| K-B2 | Grade de horários por dia da semana no admin | review | claude | K-B1 | [K-B2.md](backlog-items/K-B2.md) |
| K-B3 | Criar agendamento manual pelo admin | review | claude | K-B1 | [K-B3.md](backlog-items/K-B3.md) |
| K-B4 | Série recorrente até fim das sessões | review | claude | K-B3 | [K-B4.md](backlog-items/K-B4.md) |
| K-B5 | Progresso da série e cancelar restantes | review | claude | K-B4 | [K-B5.md](backlog-items/K-B5.md) |
| K-B6 | Sessões com data/hora independentes na série de cliente fixo | review | claude | K-B4 | [K-B6.md](backlog-items/K-B6.md) |
