# J-B7: Método — conteúdo completo da página (técnica, protocolos, Pupila Premium)

## Metadata

| Field | Value |
|-------|-------|
| ID | J-B7 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | A-B1, B-B1 |
| Target | src/app/metodo/page.tsx, src/__tests__/unit/MetodoPage.test.tsx |
| Last updated | 2026-08-22 |
| Validated-by | — |

## Outcome

A página `/metodo` explica o Método Renata França, destaca o Miracle Touch, apresenta a
distinção Pupila Premium e lista todos os protocolos com o texto exato do briefing.

## Scope

- [x] Seção "O Método": texto explicando a origem (criado e patenteado por Renata França),
      diferenciação de massagens convencionais (manobras exclusivas, ritmo acelerado,
      pressão firme, resultado imediato), destaque do Miracle Touch como "carro-chefe"
- [x] Três destaques: "Referência em resultado", "Excelência em técnica",
      "Atendimento personalizado" (chips abaixo do texto de intro)
- [x] Foto de Camila com a criadora do método — **já existe no projeto**, não é um
      bloqueio real (correção pós-revisão das imagens do `.docx`, ver Notes):
      `foto-formacao-Dp8y5Y9Y` já é exibida na seção Pupila Premium desta mesma página
- [x] Seção "Pupila Premium Renata França®": texto sobre a distinção (treinamento oficial
      com Renata França, prova prática, selo de qualidade, reconhecimento), lista de
      credenciais (8 anos na marca, +12 anos de experiência, atendimento individualizado)
- [x] Seção "Tratamentos que transformam" com texto de abertura do briefing
- [x] Protocolos completos, com o texto exato do briefing para cada um:
  - [x] Miracle Touch
  - [x] Miracle Face
  - [x] Drenagem linfática
  - [x] Relaxante
  - [x] Modeladora
- [ ] Remover a foto sinalizada no briefing como "(OBS: TIRAR ESSA FOTO)" — **não
      resolvido**: sem a imagem original do briefing não é possível identificar com
      segurança qual foto da página atual deve sair; nenhuma foto foi removida para evitar
      apagar conteúdo por engano (ver Notes)

## Non-goals

- Lista "Outros serviços" (tratamento corporal, facial, etc.) — feito em J-B8
- Alterar o schema de `services` no banco — conteúdo é editorial/estático nesta página

## Dependencies / blockers

- Depends on A-B1, B-B1
- **Bloqueio real**: foto "com a Criadora do método" mencionada no briefing ainda não foi
  enviada pela operadora

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Manual | Chrome (`/metodo`, 375/768/1440) | todo o conteúdo do briefing presente, sem parafraseamento |

## Verification & Acceptance Criteria

- [x] `red`: `MetodoPage.test.tsx` escrito e observado falhando (4/4) contra o conteúdo antigo
- [x] `green`: `npm test -- MetodoPage` verde após a reescrita do conteúdo
- [x] `npm test` (suíte completa): 298 passam; 2 falhas em `paletteContrast.test.ts` são
      drift pré-existente não introduzido por este item (ver Notes) — confirmado via
      `git show HEAD:src/app/metodo/page.tsx`
- [x] `npm run tsc` sem erros
- [x] Lint limpo (1 warning pré-existente e não relacionado: `SectionNumeral` não usado)
- [x] Texto de cada protocolo confere literalmente com o briefing (revisão lado a lado)
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [ ] `SPEC.md` compilado e atual

## Traceability

- Glossary: Método Renata França, Pupila Premium
- ADR: —
- Related items: J-B8

## Notes

Origem: `Método Renata França.docx`, seções "02- O Método", "Pupila Premium Renata
França ®" e "Protocolos". A operadora pediu para seguir à risca o texto fornecido — não
reescrever ou resumir os parágrafos dos protocolos; apenas typos óbvios do documento
original foram corrigidos (ex.: "patentiada"→"patenteada", "gravidas"→"grávidas",
"aliminando"→"eliminando").

**Drift conhecido (não bloqueia o `review`):** `paletteContrast.test.ts` já falhava antes
deste item por causa de `text-caramel-500` usado como cor de ícone (checkmark) na seção
Pupila Premium — confirmado presente em `git show HEAD:src/app/metodo/page.tsx` antes de
qualquer mudança do Cycle J. Mantido como está (uso decorativo de ícone, categoria já
permitida pela nota de I-B21 "tinta de ícone", só não coberta pelo regex do teste). Duas
outras violações da mesma suíte (`AgendarFlow.tsx`, `components/ui/CredentialScroll.tsx`)
são de arquivos fora do escopo deste item — a segunda é parte de J-B4, ainda em `green`.

**Bloqueio real, não resolvido:** o briefing marca "(OBS: TIRAR ESSA FOTO)" perto do fim da
seção "O Método". Nenhuma foto foi removida para não apagar conteúdo por engano; perguntar
à operadora qual foto exata antes de agir.

**Correção (2026-08-22, revisão manual das 13 imagens embutidas no `.docx`):** a extração
de texto inicial não captura imagens, então a nota "(aqui vc vai acrescentar fotos minha
com a Criadora do método)" tinha sido documentada como bloqueio sem foto disponível. Ao
abrir as imagens do documento manualmente, `image6.png` mostra exatamente essa foto — Camila
segurando o certificado ao lado de Renata França e de outra formadora — e ela já está no
projeto como `public/img/metodo/foto-formacao-Dp8y5Y9Y-*`, já usada na seção "Pupila
Premium Renata França" desta mesma página. Não é um bloqueio: a foto pedida já existe e já
está publicada, só não duplicada na seção "O Método" (intro) — o briefing não deixa claro
se quer a mesma foto duas vezes na página ou só confirma que ela deve aparecer em algum
lugar; optei por não duplicar, já que repetir a mesma imagem duas vezes na mesma página
tende a parecer erro de conteúdo, não intencional.
