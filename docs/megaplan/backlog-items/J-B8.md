# J-B8: Método — seção "Outros serviços"

## Metadata

| Field | Value |
|-------|-------|
| ID | J-B8 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | J-B7 |
| Target | src/app/metodo/page.tsx, src/lib/supabase/fallback-data.ts, docs/database/migrations/106_seed_metodo_other_services.sql, src/__tests__/unit/MetodoPage.test.tsx, src/__tests__/unit/queries.test.ts |
| Last updated | 2026-08-22 |
| Validated-by | — |

## Outcome

A página `/metodo` lista, numa seção própria, os tratamentos complementares que a Camila
oferece além do Método Renata França, exatamente como enumerados no briefing.

## Scope

- [x] Decisão confirmada com a operadora (2026-08-22): itens viram serviço agendável no
      banco, seguindo o padrão de I-B26 — não ficam apenas editoriais
- [x] Auditoria contra `FALLBACK_SERVICES`/seed existente: 5 dos 8 itens do briefing já
      existiam (Limpeza de pele, Peeling→"Peeling de diamante", Atendimento para gestante
      cobre "Grávidas/Pós-parto", Tratamento para linfedema e lipedema, Pré/Pós-Operatório)
- [x] `106_seed_metodo_other_services.sql`: insere os 3 itens que faltavam — Ventosaterapia,
      Microagulhamento (facial e capilar), Máscara Led — `on conflict (slug) do nothing`,
      `sort_order` 14–16 (sequência de 105)
- [x] Espelha os mesmos 3 registros em `FALLBACK_SERVICES` (`fallback-data.ts`)
- [x] Nova seção "Outros serviços" em `/metodo`, com as duas categorias do briefing
      ("Tratamento corporal" e "Tratamentos faciais"), cada item linkando para
      `/servicos/[slug]` (mesmo padrão de card/link já usado no restante do site)

## Non-goals

- Alterar preço (`price_from` continua `null` até Camila preencher em `/admin/servicos`,
  mesmo padrão de I-B26)
- Adicionar os 3 novos serviços ao wizard `/agendar` além do que `getServices()` já expõe
  automaticamente — nenhuma mudança extra necessária lá (I-B27/I-B28 já leem de `services`)

## Dependencies / blockers

- Depends on J-B7 (mesma página, seção seguinte)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/queries.test.ts` | `getServices()` retorna 16 serviços, incluindo os 3 novos |
| Unit | `src/__tests__/unit/MetodoPage.test.tsx` | seção "Outros serviços" renderiza as 2 categorias com links corretos para `/servicos/[slug]` |

## Verification & Acceptance Criteria

- [x] `red`: testes atualizados (16 serviços; seção "Outros serviços") observados falhando
- [x] `green`: `npm test` das suítes tocadas passa após a implementação
- [x] `npm test` (suíte completa): 299 passam; as mesmas 2 falhas pré-existentes de
      `paletteContrast.test.ts` documentadas em J-B7 (não relacionadas a este item)
- [x] `npm run tsc` sem erros; lint limpo (mesmo warning pré-existente de J-B7)
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [ ] `SPEC.md` compilado e atual
- [x] Migration `106_seed_metodo_other_services.sql` aplicada manualmente no Supabase real
      pelo operador (sem runner automatizado neste repo, mesmo padrão de 104/105) —
      concluído em 2026-08-22

## Traceability

- Glossary: —
- ADR: —
- Related items: J-B7, I-B26

## Notes

Origem: `Método Renata França.docx`, seção "OUTROS SERVIÇOS". Decisão de grilling
resolvida em 2026-08-22 via `AskUserQuestion`: agendável desde já (seed no banco),
seguindo o padrão de I-B26.

"Pré-Pós operatório" do briefing foi mapeado para o serviço já existente
"Pós-Operatório" (slug `pos-operatorio`, do seed `101_camila_domain.sql`) — não criado um
serviço novo duplicado. "Peelings" (plural, genérico) foi mapeado para o já existente
"Peeling de diamante" (I-B26) pela mesma razão.
