# I-B7: Preço no wizard + aviso de confirmação de pagamento

## Metadata

| Field | Value |
|-------|-------|
| ID | I-B7 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | TDD |
| Depends on | I-B6 |
| Target | src/components/booking/AgendarFlow.tsx, src/lib/utils/whatsapp.ts |
| Last updated | 2026-08-06 |
| Validated-by | — |

## Outcome

Antes de finalizar, a cliente vê o preço do serviço/plano escolhido e um aviso claro de que
o horário fica reservado por 30 minutos e o agendamento só é confirmado depois que Camila
validar o pagamento (Pix) — sem surpresa no WhatsApp.

## Scope

- [x] `AgendarFlow.tsx`: exibir preço no resumo do passo 4 — `service.price_from` (prefixo
      "a partir de") ou "Sob consulta" quando `null`. **Desvio do plano**: não usa
      `home_spa_plans.price` — este wizard nunca ofereceu seleção de plano Home Spa
      (GOLD/DIAMANTE só aparecem na página de marketing `/home-spa`); o preço exibido é
      sempre o de `selectedService.price_from`, igual para `clinic` e `home_spa`
- [x] Texto de aviso fixo antes do botão de finalizar: horário reservado por 30 min +
      "fica aguardando confirmação de pagamento até a Camila confirmar" (frase de UX — não
      é um novo campo de banco; o status técnico continua `pending_confirmation`)
- [x] `buildBookingWhatsAppUrl` (`src/lib/utils/whatsapp.ts`): novo parâmetro opcional
      `price`; inclui valor formatado (quando presente) + instrução de Pix fixa na mensagem
      enviada a Camila

## Non-goals

- Gateway de pagamento online (decisão do operador: pagamento é offline/Pix manual)
- Cobrança/valor calculado dinamicamente (usa o preço já cadastrado em `services`/
  `home_spa_plans`)

## Dependencies / blockers

- I-B6 (edita a mesma revisão do passo 4 introduzida ali; sequenciado depois para evitar
  conflito de merge)

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Unit | `src/__tests__/unit/AgendarFlow.test.tsx` | (estender) mostra preço formatado; mostra "sob consulta" quando price é null |
| Unit | `src/__tests__/unit/whatsapp.test.ts` | (estender) mensagem inclui preço + instrução de Pix |

## Verification & Acceptance Criteria

- [x] Testes unitários passam (3 novos em `AgendarFlow.test.tsx`, 3 novos em
      `whatsapp.test.ts`; suíte completa: 202/202)
- [ ] Teste manual: pendente até haver servidor dev + Supabase configurado nesta sessão
- [x] Lint/typecheck limpos no código deste item — 2 erros pré-existentes de
      `react-hooks/immutability` em `window.location.href` (linhas já existentes em `HEAD`,
      confirmado via `git show HEAD`, não introduzidos por este item) ficam fora de escopo
- [x] Documentação (glossário) atualizada
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)

## Traceability

- Glossary: [[Confirmação de pagamento (cliente-facing)]], [[Hold]], [[Handoff WhatsApp]]
- ADR: —
- Related items: I-B6, I-B8

## Notes

Grilling: "confirmação de pagamento" é só uma frase mostrada à cliente — não cria um novo
status de banco. O schema continua usando `pending_confirmation`/`confirmed` como antes
(ver glossário, termo `Booking`); documentado para não confundir futuras sessões.

Achado (fora de escopo, não corrigido aqui): `npx eslint src/components/booking/AgendarFlow.tsx`
reporta 2 erros `react-hooks/immutability` nas duas linhas `window.location.href = ...`
já existentes no arquivo antes deste item (confirmado com `git show HEAD`). É a nova regra
do plugin React Compiler (bundlada no `eslint-config-next` do Next 16) tratando reatribuição
de `window.location.href` como "mutação de valor externo". Padrão de browser legítimo — se
o operador quiser lint 100% limpo no repo, vale um item próprio para revisar/silenciar essa
regra especificamente para navegação via `window.location`, não travar neste item.
