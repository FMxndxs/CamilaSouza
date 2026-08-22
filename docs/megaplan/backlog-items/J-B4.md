# J-B4: CredentialScroll — lista de credenciais do Método

## Metadata

| Field | Value |
|-------|-------|
| ID | J-B4 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | A-B1 |
| Target | src/components/ui/CredentialScroll.tsx, src/__tests__/unit/CredentialScroll.test.tsx |
| Last updated | 2026-08-22 |
| Validated-by | — |

## Outcome

A faixa de credenciais que rola abaixo do hero (fundo verde) mostra exatamente a lista
pedida no briefing, substituindo os itens antigos.

## Scope

- [x] Lista `CREDENTIALS` atualizada para: Método Renata França, Miracle Touch, Miracle
      Face, Drenagem Linfática, Relaxante, Pós-Operatório, Pupila Premium, Home Spa
- [x] Itens antigos removidos: Pré-Operatório (isolado), Home Spa SJC (renomeado p/ Home Spa)
- [x] Confirmar que o fundo do componente já está em verde (a `section` do próprio
      `CredentialScroll` já tem `bg-forest-800` fixo — não herda, é do componente)
- [x] Rodar `npm test` sobre o componente (`CredentialScroll.test.tsx`, criado nesta sessão)

## Non-goals

- Alterar a mecânica de scroll/animação do componente — só a lista de itens

## Dependencies / blockers

- Depends on A-B1 (paleta/tokens)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/CredentialScroll.test.tsx` (criar se não existir) | todos os 8 itens do briefing presentes, na ordem pedida |

## Verification & Acceptance Criteria

- [x] `npm test` (suíte completa): 319 passam, 0 falhas
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [ ] `SPEC.md` compilado e atual

## Traceability

- Glossary: Método Renata França
- ADR: —
- Related items: A-B1, J-B1

## Notes

Código já escrito no working tree (não commitado). A imagem `image4.png` extraída do
`.docx` mostra a faixa verde do site antigo (Lovable) com a lista de credenciais — é a
referência visual do "esse botão de cima" citado no briefing, confirmando que o pedido é
sobre este componente, não sobre a seção "Tratamentos que transformam" da Home.
