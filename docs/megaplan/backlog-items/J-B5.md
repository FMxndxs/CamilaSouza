# J-B5: StatBand — estatísticas e credenciais atualizadas

## Metadata

| Field | Value |
|-------|-------|
| ID | J-B5 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | A-B1 |
| Target | src/components/ui/StatBand.tsx, src/__tests__/unit/StatBand.test.tsx |
| Last updated | 2026-08-22 |
| Validated-by | — |

## Outcome

A faixa de estatísticas da Home mostra os números atualizados do briefing e troca um dos
quatro blocos por "Pupila Premium — Renata França", com fundo escuro para dar mais
destaque.

## Scope

- [x] `+10 Mil` → `+15 Mil` atendimentos realizados
- [x] `+10 Anos` → `+12 Anos` de experiência
- [x] Bloco "+5 Mil avaliações no Google" removido
- [x] Bloco "1ª Sessão — Resultados visíveis" mantido, texto simplificado
- [x] Novo bloco "Pupila Premium — Renata França"
- [x] Fundo do componente: `cream-50`/`sand-200` → `forest-800`, texto em `cream-50`
- [x] Rodar `npm test` e checar contraste WCAG AA do novo fundo escuro (`StatBand.test.tsx`
      criado nesta sessão; `paletteContrast.test.ts` verde)

## Non-goals

- Puxar esses números de uma fonte dinâmica (banco/CMS) — permanecem hardcoded como já eram

## Dependencies / blockers

- Depends on A-B1 (paleta/tokens)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/paletteContrast.test.ts` | contraste cream-50/forest-800 no novo StatBand |

## Verification & Acceptance Criteria

- [x] `npm test` (suíte completa): 319 passam, 0 falhas
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [ ] `SPEC.md` compilado e atual

## Traceability

- Glossary: Pupila Premium
- ADR: —
- Related items: A-B1, I-B21 (contraste), J-B4 (mesma seção "Método" do briefing)

## Notes

Código já escrito no working tree (não commitado). Origem: `Método Renata França.docx`,
trecho "Alterar dados: +15 mil atendimentos realizados / +12 anos de experiência /
Resultados visíveis 1° sessão / Pupila Premium Renata França".
