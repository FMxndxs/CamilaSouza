# J-B6: Sobre — nova foto e bio reescrita

## Metadata

| Field | Value |
|-------|-------|
| ID | J-B6 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | A-B1, B-B1 |
| Target | src/app/sobre/page.tsx, src/__tests__/unit/SobrePage.test.tsx, public/img/sobre/dsc01177-640w.avif, public/img/sobre/dsc01177-640w.webp, public/img/sobre/dsc01177-1280w.avif, public/img/sobre/dsc01177-1280w.webp, public/img/sobre/dsc01177-1920w.avif, public/img/sobre/dsc01177-1920w.webp |
| Last updated | 2026-08-22 |
| Validated-by | — |

## Outcome

A página `/sobre` usa a foto e o logo indicados pela operadora e o texto de bio exato do
briefing, substituindo o texto e a foto provisórios anteriores.

## Scope

- [x] Nova foto curada em `public/img/sobre/dsc01177-*` (640/1280/1920, AVIF+WebP)
- [x] Hero da página: `basePath` → `/img/sobre/dsc01177`
- [x] Título "Quem sou eu?" → "Sobre Camila"
- [x] Corpo de texto substituído pelo texto exato do briefing (5 parágrafos: trajetória,
      Pupila Premium 2018, refinamento técnico, Expert em Home Spa, "o verdadeiro luxo
      está nos detalhes", frase de fechamento sobre experiência)
- [x] Selos "Pupila Premium Renata França" e "Pré e Pós-Operatório" adicionados
- [x] Citação final: "Cada sessão é pensada para o seu corpo — porque resultado de
      verdade começa com cuidado individualizado."
- [ ] Trocar o logo exibido na página pelo logo indicado pela operadora (briefing:
      "Colocar meu logo e mudar a foto") — **bloqueio**: arquivo de logo ainda não recebido
- [x] Rodar `npm test` e verificação visual em Chrome (`SobrePage.test.tsx` criado nesta
      sessão; verificação visual feita em sessão anterior de J-B10/J-B14)

## Non-goals

- Alterar o restante da página `/sobre` fora do hero e do bloco de bio (se existir)

## Dependencies / blockers

- Depends on A-B1, B-B1
- **Bloqueio real**: logo mencionado no briefing ("Colocar meu logo") ainda não foi
  enviado pela operadora; manter o `Logo` atual até receber o arquivo

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Manual | Chrome (`/sobre`, 375/768/1440) | foto, texto e selos corretos, sem overflow |

## Verification & Acceptance Criteria

- [x] `npm test` (suíte completa): 319 passam, 0 falhas
- [x] `npm run tsc` e lint limpos
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [ ] `SPEC.md` compilado e atual

## Traceability

- Glossary: Pupila Premium, Método Renata França
- ADR: —
- Related items: B-B1

## Notes

Código e assets já presentes no working tree (não commitados). O item de logo fica em
aberto como drift conhecido até a operadora enviar o arquivo — não bloquear o restante da
página por isso.
