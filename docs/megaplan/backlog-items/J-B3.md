# J-B3: Hero da Home — foto, frase de impacto e botões

## Metadata

| Field | Value |
|-------|-------|
| ID | J-B3 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | A-B1 |
| Target | src/app/page.tsx, src/__tests__/unit/HomeHero.test.tsx, public/img/hero/hero-07-640w.avif, public/img/hero/hero-07-640w.webp, public/img/hero/hero-07-1280w.avif, public/img/hero/hero-07-1280w.webp, public/img/hero/hero-07-1920w.avif, public/img/hero/hero-07-1920w.webp |
| Last updated | 2026-08-22 |
| Validated-by | — |

## Outcome

O hero da Home usa a foto "de marrom" indicada no briefing (galeria
`rafaeljonpfotografia.pixieset.com/camilasouza`), com a nova frase de impacto e os dois
botões renomeados exatamente como pedido.

## Scope

- [x] Nova foto curada em `public/img/hero/hero-07-*` (640/1280/1920, AVIF+WebP)
- [x] `page.tsx`: `basePath` do `ResponsivePicture` do hero → `/img/hero/hero-07`
- [x] Frase de impacto trocada para "Especialista em resultados visíveis desde a primeira sessão"
- [x] Botão 1: "Agende sua experiência"; Botão 2: "Conheça os serviços"
- [x] Hero unificado em um único bloco full-bleed (imagem 100% da tela em todos os
      breakpoints) — **corrigido em 2026-08-22**: a primeira versão tinha um painel de
      texto sólido verde (40% da tela) ao lado da foto (60%) só no desktop, criando uma
      quebra visual dura contra o fundo marrom da foto. A operadora reportou o problema;
      confirmou a opção de foto em tela cheia (em vez de aproximar a cor do painel do
      marrom da foto). Removido o painel lateral; um único bloco com scrim de gradiente
      (igual ao que já existia só no mobile) agora vale para todos os breakpoints
- [ ] Confirmar com Camila que a foto publicada é a exata indicada ("colocar essa que estou de marrom")
- [x] Rodar `npm test` e verificação visual em Chrome (mobile + desktop)

## Non-goals

- Seção "Quem sou eu" na Home — não existe like teaser section na Home atual (já era
  parte do hero/Sobre); nada a remover aqui. Se a operadora identificar um bloco
  equivalente durante a revisão visual, tratar como bug via `J-B3.B1`.

## Dependencies / blockers

- Depends on A-B1 (tokens de imagem responsiva, `ResponsivePicture`)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/HomeHero.test.tsx` | título (h1) e os dois CTAs renderizam uma única vez — sem bloco duplicado mobile/desktop |
| Manual | Chrome (375/768/1440) | imagem carrega, scrims legíveis, botões funcionam (WhatsApp + `/servicos`); sem quebra de painel sólido contra a foto |

## Verification & Acceptance Criteria

- [x] `red`: teste observado falhando antes de existir a versão unificada (heading duplicado)
- [x] `green`: `npm test` verde após unificar o hero num único bloco full-bleed
- [x] `npm test` (suíte completa): 312 passam; as mesmas 2 falhas pré-existentes de
      `paletteContrast.test.ts` documentadas em J-B7 (não relacionadas a este item)
- [x] `npm run tsc` sem erros; lint com 1 warning pré-existente (`SignatureCurve` não
      usado, já presente no `HEAD` antes deste item)
- [x] Verificação manual no Chrome: hero em tela cheia no desktop (1568px) e mobile
      (viewport reduzido), sem painel sólido, texto legível sobre o scrim
- [ ] Confirmação da operadora sobre a foto escolhida
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [ ] `SPEC.md` compilado e atual

## Traceability

- Glossary: —
- ADR: —
- Related items: A-B1, J-B1 (cor do header sobre o hero)

## Notes

Código e assets já presentes no working tree (não commitados) no momento em que este item
foi documentado. Origem: `Método Renata França.docx` (transfer WhatsApp, 2026-08-22).

**Correção de layout (2026-08-22, mesma sessão, depois do restante do Cycle J):** a
operadora reportou que "a foto da tela principal precisa preencher todo o campo ou o
background do texto precisa ter uma cor parecida com o fundo marrom da imagem para
destacar". Apresentadas as duas opções via `AskUserQuestion`; escolhida a foto em tela
cheia. Layout anterior tinha dois blocos duplicados (`md:hidden` para mobile,
`hidden md:flex` para desktop) — o de desktop reservava 40% da largura para um painel de
texto com fundo `bg-forest-800` sólido ao lado da foto (60%), o que ficava com uma quebra
visual dura contra o fundo marrom-escuro da foto. Consolidado em um único bloco full-bleed
(a mesma estrutura que já existia só para mobile), removendo a duplicação de JSX.
