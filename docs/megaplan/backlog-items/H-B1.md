# H-B1: Overhaul criativo e visual (fotos, Home Spa, interatividade)

## Metadata

| Field | Value |
|-------|-------|
| ID | H-B1 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | build + test + lint + visual (navegador) |
| Depends on | 0-B3, A-B1, B-B1, C-B1, D-B1, D-B2 |
| Target | src/components/ui/{RitualScroll,Lightbox,BentoGallery,Filmstrip,SectionNumeral,PullQuote}.tsx, src/app/home-spa/page.tsx, src/app/resultados/page.tsx, src/app/page.tsx, public/img/, docs/media-manifest.md |
| Last updated | 2026-08-05 |
| Validated-by | — |

## Outcome

O site usa muito mais do acervo fotográfico real da Camila (24 fotos novas curadas, além
das 11 já em uso), com o Home Spa redesenhado como página-âncora (hero em tela cheia,
narrativa em scroll do ritual em 4 momentos, vantagens em cards visuais, planos com
identidade própria por cor, depoimento em destaque, galeria ampliada), a galeria de
`/resultados` reconstruída em mosaico com filtro por categoria e lightbox, e a home com
mais respiro fotográfico e uma citação em destaque — tudo dentro da paleta/tipografia
"Refúgio" já estabelecida, sem dependência npm nova.

## Scope

- [x] Curadoria e otimização de 24 fotos novas (`resultados-07..25`, `home-spa-06..10`),
      categorizadas (atendimento/ambiente/retrato/detalhe) em `docs/media-manifest.md`
- [x] `RitualScroll`: narrativa em scroll em tela cheia (IntersectionObserver), com
      fallback estático para `prefers-reduced-motion`
- [x] `Lightbox`: modal de imagem em tela cheia com navegação por teclado
- [x] `BentoGallery`: grade em mosaico com filtro por categoria, integrada ao Lightbox
- [x] `Filmstrip`: rolagem horizontal nativa (scroll-snap) para depoimentos
- [x] `SectionNumeral` e `PullQuote`: toques editoriais reutilizáveis
- [x] `/home-spa` redesenhada por completo (hero, ritual, vantagens, planos, depoimento,
      galeria, área de atendimento)
- [x] `/resultados` com galeria em mosaico + filtro + depoimentos em filmstrip
- [x] `/` (home) com seção de respiro fotográfico, uso de `hero-02` (antes órfã), citação
      em destaque antes do CTA final

## Non-goals

- Alterar agenda, painel admin ou schema do banco (fora de escopo desta fase)
- Trocar paleta/tipografia base
- Dependências npm novas

## Dependencies / blockers

- Nenhum bloqueio remanescente. Durante a execução, o subagente de curadoria (H1) foi
  interrompido por limite de sessão antes de escrever o manifesto — completado
  manualmente por mim revisando cada foto nova diretamente. O subagente de componentes
  (H2) reportou "todos os 5 componentes" mas substituiu `RitualScroll` por `Filmstrip`
  sem avisar — descoberto porque o agente do Home Spa (H3) sinalizou a ausência do
  arquivo; corrigido construindo o componente de verdade.

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/{Lightbox,BentoGallery}.test.tsx` | navegação por teclado, filtro por categoria |
| Build | `npm run build` | 24 rotas geram sem erro |
| Visual | navegador (dev server, Chrome) | RitualScroll troca de foto corretamente, planos com cor certa, galeria e filmstrip funcionam |

## Verification & Acceptance Criteria

- [x] `npm run build`, `npm test` (157 testes), `npm run lint` verdes
- [x] `RitualScroll` verificado visualmente — crossfade entre os 4 momentos funciona sem
      sobreposição ou imagem quebrada
- [x] Planos GOLD/DIAMANTE com cores corretas (caramelo/sage) confirmadas visualmente
- [x] Galeria e depoimentos verificados em `/resultados` e `/home-spa`
- [x] Status set to `done` em `backlog.md` e neste arquivo

## Traceability

- Glossary: —
- ADR: —
- Related items: 0-B3 (mídia), A-B1 (design system)

## Notes

### Bugs reais encontrados e corrigidos nesta revisão (não reportados pelos subagentes)

1. **Classes Tailwind dinâmicas quebradas** (`src/app/home-spa/page.tsx`): o código usava
   `text-${accentColor}` (template literal com variável JS) para colorir os planos —
   Tailwind só compila classes que aparecem como strings literais completas no
   código-fonte; classes interpoladas nunca são geradas no CSS final. Corrigido com
   variáveis contendo strings completas por branch (`isGold ? "text-caramel-500" :
   "text-sage-600"`).
2. **`RitualScroll` com `sticky` fora do container de scroll**: a primeira versão
   colocava a camada fixa (`sticky`) como irmã do trilho de gatilhos, não filha — sticky
   só funciona dentro do mesmo container que tem a altura de rolagem. Resultado: página
   em branco na seção do ritual. Corrigido aninhando a camada sticky dentro do container
   com `height: N*100vh` e tornando os gatilhos `position: absolute` (sem altura extra).
3. **Imagens 1920w ausentes causando 404 sem fallback**: `home-spa-07/08/09/10` só têm
   640w/1280w gerados (não 1920w), mas `RitualScroll` e `BentoGallery` pediam 1920w por
   padrão. Quando o navegador escolhe o candidato 1920w do `srcset` e ele retorna 404, **não
   há fallback automático** para outro candidato — a imagem simplesmente não aparece.
   Corrigido fixando `widths={[640, 1280]}` nesses dois componentes (nenhuma foto do
   catálogo tem menos que 1280w, então é sempre seguro).

Essas três correções só foram encontradas porque cada página redesenhada foi aberta de
verdade no navegador e testada com scroll real — nenhum subagente relatou nenhuma delas
nos próprios resumos, apesar de terem rodado `npm run build` (que não pega esse tipo de
erro: build TypeScript/ESLint não executa CSS no navegador nem faz requisições HTTP reais
de imagem).

### Correções pós-feedback do operador (2026-08-05, segunda rodada)

Depois de ver a v1 no navegador, o operador apontou três problemas reais:

1. **Fotos de "resultados" com conteúdo errado.** `resultados-01` a `06` (curadas no
   Cycle 0, nunca revisadas visualmente por mim até agora) são fotos de **moda/produto em
   estúdio** (Camila posando com potes de creme em looks de festa, fundo cinza) — sem
   nenhuma relação com sessão de tratamento — mas estavam rotuladas como "Sessão de
   drenagem linfática", "Atendimento de modelagem corporal", "Espaço de atendimento" etc.
   Removidas da galeria e substituídas por fotos reais de atendimento já verificadas
   (`resultados-17`, `resultados-24`, além das já existentes `09/20/21/23`).
2. **Depoimentos "esquisitos".** O `Filmstrip` usava `min-w-[420px]` (só largura mínima,
   sem teto) — o texto do depoimento nunca quebrava linha, o cartão crescia até caber o
   texto numa única linha e ocupava a tela quase inteira, cortando o texto na borda, com a
   barra de rolagem nativa do navegador visível (feia, fora do padrão visual do site).
   Corrigido: `Filmstrip` reescrito com largura fixa por cartão, altura uniforme
   (stretch), barra de rolagem nativa escondida, e **navegação por setas + indicadores de
   posição clicáveis** (antes só dava pra arrastar/rolar, sem nenhum controle visível).
3. **Legibilidade geral do texto sobre foto.** No hero do Home Spa e no `RitualScroll`, o
   texto (principalmente o rótulo em `caramel-500`) ficava com contraste baixo dependendo
   do brilho da foto por trás. Corrigido colocando o bloco de texto sobre um cartão
   semi-opaco (`bg-forest-800/35` com `backdrop-blur`) em vez de depender só do gradiente
   de fundo — funciona com qualquer foto, clara ou escura. Também reforcei o gradiente
   base (mais escuro, cobrindo mais área) e ajustei o crossfade do `RitualScroll` (0.6s →
   0.9s, com leve zoom de entrada) para a troca de foto ficar mais suave.

Revalidado após as três correções: `npm run build` (24 rotas), `npm test` (157 testes),
`npm run lint` — todos verdes. Confirmado visualmente no navegador: cartões de depoimento
com largura fixa e setas funcionais, texto do ritual legível sobre a foto em luz dourada,
galeria sem mais fotos de produto/moda misturadas com fotos de atendimento.
