# I-B8: Home Spa — checagem branda de região

## Metadata

| Field | Value |
|-------|-------|
| ID | I-B8 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | I-B7 |
| Target | src/components/booking/AgendarFlow.tsx |
| Last updated | 2026-08-06 |
| Validated-by | — |

## Outcome

Ao escolher Home Spa e informar uma cidade fora da área de atendimento, a cliente vê um
aviso e um jeito de falar com Camila pelo WhatsApp — mas não é bloqueada de continuar o
agendamento.

## Scope

- [x] Nova `src/lib/booking/serviceArea.ts` (`isInServiceArea`): compara cidade
      (case-insensitive, sem acento via `normalize('NFD')`) contra a lista de cidades —
      **desvio do plano**: a lista é uma constante local, não uma leitura de
      `settings.service_area` em runtime (ver Notes)
- [x] `AgendarFlow.tsx`, passo de endereço (`location === 'home_spa'`): fora da área → aviso
      inline + CTA WhatsApp ("combine com a Camila"); formulário **continua submissível** —
      sem bloqueio

## Non-goals

- Bloqueio total de Home Spa fora da área (decisão do operador: aviso, não bloqueio)
- Geocoding/validação de endereço real (só comparação de string de cidade)

## Dependencies / blockers

- I-B7 (mesmo componente, editado em sequência)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/AgendarFlow.test.tsx` | (estender) cidade dentro da área não mostra aviso; cidade fora mostra aviso mas não desabilita o submit |

## Verification & Acceptance Criteria

- [x] Testes unitários passam (4 em `serviceArea.test.ts`, 2 em `AgendarFlow.test.tsx`;
      suíte completa: 208/208)
- [ ] Teste manual: pendente até haver servidor dev + Supabase configurado nesta sessão
- [x] Lint/typecheck limpos no código deste item (os 2 erros pré-existentes de
      `react-hooks/immutability` seguem documentados em I-B7, não introduzidos aqui)
- [x] Documentação (glossário) atualizada
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)

## Traceability

- Glossary: [[Checagem branda de região (soft region check)]], [[Local (location)]]
- ADR: —
- Related items: I-B6, I-B7

## Notes

**Drift vs. plano original:** o plano assumia leitura de `settings.service_area` em
runtime. Na implementação, descobri que a tabela `settings` **não tem política de leitura
pública** — só `"admin all settings"` (RLS gate em `admin_users`), então uma cliente
deslogada/guest não conseguiria ler essa chave via anon key. Em vez de abrir uma política
pública nova em `settings` (mudança de banco fora do escopo de um aviso de UI branda),
dupliquei as duas cidades como constante em `src/lib/booking/serviceArea.ts` — o mesmo
padrão já usado em `Footer.tsx` e `/home-spa` (que também hardcodam "São José dos Campos e
Jacareí" como texto de marketing). Se a área de atendimento mudar, atualizar nos três
lugares (aqui, `Footer.tsx`, `/home-spa`) e na seed de `101_camila_domain.sql` — ou, como
item futuro, adicionar uma política pública de leitura para `settings` e buscar a lista
uma vez via Server Component, se a duplicação virar um problema real.
