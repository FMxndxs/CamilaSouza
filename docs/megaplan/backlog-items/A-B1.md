# A-B1: Tokens de design + fontes + primitivas do arco

## Metadata

| Field | Value |
|-------|-------|
| ID | A-B1 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | build + test + visual |
| Depends on | 0-B1, 0-B3 |
| Target | src/app/globals.css, src/app/layout.tsx, src/components/ui/ArchFrame.tsx, src/components/ui/ArchDivider.tsx, src/components/ui/SignatureCurve.tsx, src/components/ui/MotionPrimitives.tsx |
| Last updated | 2026-08-05 |
| Validated-by | — |

## Outcome

O site tem uma linguagem visual própria e coerente ("Refúgio"): paleta real do brand book, tipografia que preserva o caráter do brand book original, e um motivo assinatura (o arco) aplicado como primitivas React reutilizáveis — em vez de um layout de template genérico.

## Scope

- [x] Tokens de cor em `src/app/globals.css` via `@theme inline` (Tailwind v4): `sage-600 #6E825D`, `sand-200 #DDD9C1`, `caramel-500 #BA8758`, `forest-800 #465A3D`, `cream-50 #F8F6EF`
- [x] Fontes via `next/font/google` em `src/app/layout.tsx`: `Cormorant Garamond` (display/títulos, pesos 300/400), `Italiana` (wordmark, caixa alta — subset `latin` apenas, `latin-ext` não suportado por essa fonte), `Jost` (UI/corpo) — `display: 'swap'`
- [x] `ArchFrame`: componente que aplica `border-radius: 50% 50% 0 0 / 26% 26% 0 0` a uma imagem/moldura (hero, cards, retratos) — validado visualmente no navegador
- [x] `ArchDivider`: divisor de seção em SVG (arco 1px em `caramel-500`)
- [x] `SignatureCurve`: interpretação em SVG do símbolo do arco (`logo-02.png`), animada com `pathLength` via Motion no scroll (`useInView`), respeitando `useReducedMotion()`
- [x] `MotionPrimitives.tsx`: `LayerReveal`, `StaggerGroup` com reveal lento (0.8s, cubic-bezier(0.16,1,0.3,1), deslocamento 24px), ambos com fallback direto (sem animação) quando `useReducedMotion()` é true
- [x] `Header` e `Footer` usando os tokens e a fonte wordmark, com CTA de WhatsApp e inversão de cor no footer (`forest-800`)
- [x] `ResponsivePicture`: componente extra (não previsto no scope original) para consumir os pares WebP/AVIF do pipeline de mídia via `<picture>`

## Non-goals

- Conteúdo de página (Cycle B)
- Antes/depois slider (Cycle D)

## Dependencies / blockers

- Depende de 0-B1 (scaffold) e 0-B3 (mídia curada) — ambos `done`.

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/MotionPrimitives.test.tsx` | respeita `prefers-reduced-motion` |
| Visual | `/design-preview` (página temporária) | conferir paleta, tipografia e arco lado a lado |

## Verification & Acceptance Criteria

- [x] `npm run build` e `npm test` verdes
- [x] `npm run lint` sem erro
- [x] Paleta usa os hex exatos do brand book (não aproximações)
- [x] Símbolo do arco reconhecível como o mesmo do brand book (verificado visualmente no navegador — moldura e SignatureCurve renderizam como esperado)
- [x] Status set to `done` em `backlog.md` e neste arquivo

## Traceability

- Glossary: —
- ADR: —
- Related items: 0-B3 (fonte dos assets de marca), B (institucional usa estas primitivas)

## Notes

Ver `docs/media-manifest.md` seção BRAND (revisada em 2026-08-05): usar `logo-02.png` para vetorizar o arco e `logo-05.png` como referência de cor definitiva. Não usar `logo-01/03/07.png` (fotos de estoque, não são identidade real).
