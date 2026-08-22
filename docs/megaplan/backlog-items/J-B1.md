# J-B1: Header — fundo verde-escuro e tom claro dos controles

## Metadata

| Field | Value |
|-------|-------|
| ID | J-B1 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | A-B1 |
| Target | src/components/layout/Header.tsx, src/components/layout/MobileNav.tsx, src/components/layout/UserMenu.tsx |
| Last updated | 2026-08-22 |
| Validated-by | — |

## Outcome

O topo do site (header) fica em verde-escuro (`forest-800`) com Logo, menu, `UserMenu` e
botão "Agendar" adaptados a fundo escuro, conforme pedido no briefing: "trocar a cor do
topo do site p/ verde".

## Scope

- [x] `Header.tsx`: fundo de `bg-cream-50/90` → `bg-forest-800/95`, borda, `Logo tone="dark"` → `tone="light"`
- [x] `Header.tsx`: cor do texto dos links de nav e do botão "Agendar" invertidas para contraste em fundo escuro
- [x] `UserMenu.tsx`: nova prop `tone?: "dark" | "light"` para renderizar em cream-50 quando `tone="light"`
- [x] `MobileNav.tsx`: ícone do botão "Abrir menu" em `text-cream-50`
- [x] Verificar contraste WCAG AA de todos os elementos do header em fundo `forest-800` (reaproveitado `paletteContrast.test.ts` de I-B21 — suíte completa verde)
- [x] Rodar `npm test` e `npm run tsc` sobre os arquivos tocados

## Non-goals

- Tipografia (fonte/tamanho) dos links do menu — feito em J-B2
- Mudanças no `Footer` ou em outras superfícies de cor fora do header

## Dependencies / blockers

- Depends on A-B1 (tokens de design e paleta)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/paletteContrast.test.ts` | garantir que as combinações novas (cream-50 sobre forest-800) mantêm contraste AA |

## Verification & Acceptance Criteria

- [x] `npm test` (suíte completa): 319 passam, 0 falhas
- [x] `npm run tsc` e lint limpos nos arquivos tocados
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [ ] `SPEC.md` compilado e atual

## Traceability

- Glossary: —
- ADR: —
- Related items: A-B1, I-B21 (base de tipografia/contraste), J-B2 (tipografia do menu)

## Notes

Código já escrito e presente no working tree (não commitado) no momento em que este item
foi documentado — captura o trabalho feito antes do `document (pre)` formal, em desacordo
com a ordem padrão do workflow. Origem: `Método Renata França.docx` (transfer WhatsApp,
2026-08-22).

**Fechamento (2026-08-22, mais tarde na mesma sessão):** a suíte completa só ficou 100%
verde depois que dois problemas pré-existentes de `paletteContrast.test.ts` foram
corrigidos de verdade (não relacionados a este item, mas bloqueavam o commit via hook) —
ver Notes de `AgendarFlow.tsx` e do allowlist do teste no commit desta sessão.
