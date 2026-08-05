# D-B2: Depoimentos reais + refinamento visual (spotlight, magnetismo, hover)

## Metadata

| Field | Value |
|-------|-------|
| ID | D-B2 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | lint (arquivos tocados) + visual (navegador) |
| Depends on | D-B1, A-B1 |
| Target | src/lib/supabase/fallback-data.ts, src/components/ui/MagneticButton.tsx, src/components/ui/SpotlightCard.tsx, src/components/ui/ArchFrame.tsx, src/components/layout/Header.tsx, src/app/page.tsx, src/app/servicos/page.tsx, src/app/resultados/page.tsx |
| Last updated | 2026-08-05 |
| Validated-by | — |

## Outcome

Os depoimentos de fallback deixam de ser fictícios ("Cliente A/B/C") e passam a ser os 4
depoimentos reais já publicados por Camila no Google Reviews e exibidos publicamente no site
atual dela. Além disso, o site recebeu uma camada de refinamento visual pesquisada em
plataformas de referência (Origin UI, Skiper UI, Cult UI, React Bits, 21st.dev, Uiverse) —
reimplementada do zero (sem copiar código de terceiros) e adaptada à paleta/tom sóbrio da
marca: cards de serviço/depoimento com "spotlight" que acompanha o cursor, CTAs com atração
magnética sutil, e moldura em arco com sombra progressiva + zoom opcional no hover.

## Scope

- [x] Substituir depoimentos fictícios pelos 4 reais (Tainara M., Fernanda R., Isabela C.,
      Juliana P.) extraídos de `camilasouzametodorenatafranca.lovable.app/#depoimentos`
- [x] `MagneticButton`: CTA com atração sutil ao cursor (máx. ~14px), sem dependência nova,
      respeita `prefers-reduced-motion` — aplicado no CTA do Header e nos dois CTAs
      principais da home
- [x] `SpotlightCard`: brilho radial sage-600 em baixa opacidade que acompanha o cursor —
      aplicado nos cards de `/servicos` e nos cards de depoimento em `/resultados`
- [x] `ArchFrame`: anel sutil + sombra progressiva no hover; nova prop `zoomOnHover` aplicada
      na galeria de `/resultados`
- [x] Redesign dos cards de depoimento (aspas grandes em `font-display`, texto em itálico,
      régua fina separando nome/nota) e cabeçalho da galeria centralizado, consistente com o
      resto do site

## Non-goals

- Efeitos de tilt 3D / glow em cursor customizado (avaliados na pesquisa, descartados por
  não combinarem com o tom sóbrio da marca)
- Qualquer dependência nova de animação — tudo construído com Motion (já presente) e CSS puro

## Dependencies / blockers

- Nenhum. Trabalho feito em paralelo ao subagente do Cycle E, em arquivos que não se
  sobrepõem aos dele (ver constraints do E-B1).

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Lint | arquivos listados em Target | `npx eslint <arquivos>` sem erros/avisos |
| Visual | navegador (dev server, Chrome) | spotlight visível no hover dos cards; ArchFrame com sombra progressiva; depoimentos reais renderizando |

## Verification & Acceptance Criteria

- [x] Lint limpo nos arquivos tocados (build completo do projeto fica pendente até o Cycle E
      finalizar, já que ele está com arquivos em estado intermediário)
- [x] Depoimentos exibidos são os reais da Camila, não mais placeholders genéricos
- [x] Efeitos confirmados visualmente no navegador (spotlight, sombra do ArchFrame)
- [x] Status set to `done` em `backlog.md` e neste arquivo

## Traceability

- Glossary: —
- ADR: —
- Related items: D-B1, A-B1

## Notes

Pesquisa de referência: Origin UI, Skiper UI, Cult UI, React Bits, Uiverse, 21st.dev — técnicas
identificadas (tracking de cursor, transforms compostos/GPU, spring physics, perspectiva 3D)
documentadas conceitualmente; apenas as que combinam com o perfil "Refúgio" (sóbrio, elegante)
foram implementadas. Efeitos de tilt 3D agressivo e glow neon foram conscientemente descartados.
