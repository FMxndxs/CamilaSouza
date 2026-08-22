# J-B2: Tipografia dos links de menu (Header/MobileNav)

## Metadata

| Field | Value |
|-------|-------|
| ID | J-B2 |
| Status | pending |
| Workflow Step | document (pre) |
| Owner | claude |
| Verification | TDD |
| Depends on | A-B1, J-B1 |
| Target | src/components/layout/Header.tsx, src/components/layout/MobileNav.tsx, src/app/globals.css |
| Last updated | 2026-08-22 |
| Validated-by | — |

## Outcome

Os itens do menu (Sobre, Método, Serviços, Home Spa etc.) usam uma fonte mais moderna e
delicada, em tamanho maior, conforme o briefing: "Trocar a letra, aumentar a fonte dos
menus [...] essa fonte não está boa, precisamos mudar, use fontes modernas, mais delicada."

## Scope

- [ ] Definir, junto da operadora, a fonte substituta dentro das já carregadas pelo projeto
      (Jost como candidata natural — já é a fonte de corpo do design system) ou avaliar
      nova importação, respeitando o teto de fontes definido em A-B1
- [ ] `Header.tsx`: aumentar `text-base` → próximo degrau da escala tipográfica nos links de nav
- [ ] `MobileNav.tsx`: mesmo ajuste de fonte/tamanho nos links do menu mobile
- [ ] Validar que o novo tamanho não quebra o layout no breakpoint `lg:` (ver nota de I-B21
      sobre o header transbordar em 768px)

## Non-goals

- Trocar a fonte de títulos (`font-display`, Cormorant) — fora de escopo, briefing menciona
  só os menus
- Alterar cor do header — feito em J-B1

## Dependencies / blockers

- Depends on A-B1 (fontes do design system) e J-B1 (cor de fundo do header, para calibrar
  contraste da nova tipografia)
- **Bloqueio real**: o briefing não especifica qual fonte usar, só que a atual "não está
  boa" — decisão de qual fonte concreta cabe à operadora antes do `red`

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/paletteContrast.test.ts` | contraste mantido após mudança de peso/tamanho de fonte |
| Manual | Chrome (`/`, breakpoints 375/768/1440) | confirmar leitura e ausência de overflow no header |

## Verification & Acceptance Criteria

- [ ] `python scripts/megaplan/megaplan.py check J-B2` gate passa em cada transição
- [ ] `npm test` verde
- [ ] Verificação visual manual nos 3 breakpoints padrão do projeto
- [ ] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [ ] `SPEC.md` compilado e atual

## Traceability

- Glossary: —
- ADR: —
- Related items: A-B1, I-B21, J-B1

## Notes

Item aberto porque o briefing pede "usar fontes modernas, mais delicada" sem nomear a
fonte — grilling não resolveu essa ambiguidade fora do escopo de nomenclatura de domínio
(é uma decisão de design, não de glossário). Confirmar com Camila/operadora antes do `red`.
