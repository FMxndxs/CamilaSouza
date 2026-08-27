# K-B1: `availability_rules` como âncora de slot

## Metadata

| Field | Value |
|-------|-------|
| ID | K-B1 |
| Status | review |
| Workflow Step | document (post) |
| Owner | claude |
| Verification | none |
| Depends on | — |
| Target | docs/database/migrations/109_slot_grid.sql |
| Last updated | 2026-08-27 |
| Validated-by | — |

<!-- Target: SQL puro, aplicado à mão no SQL Editor do Supabase (sem CLI de
     migration neste projeto). `Verification: none` (AGENTS.md — só esse valor,
     não "manual", bypassa red/green) porque não há harness de banco no repo
     para rodar a RPC contra um Postgres real em CI/local; a evidência que
     substitui o red/green é a saída da query antes/depois, que precisa ir em
     `## Notes` antes de fechar `review` de verdade. -->

## Outcome

Camila consegue oferecer uma grade de horários fixos por dia (ex.: terça
09/11/13/15/17) em vez de qualquer horário dentro de uma janela — pré-requisito de
K-B2.

## Scope

- [x] `docs/database/migrations/109_slot_grid.sql`:
  - Reescreve `get_available_slots` removendo o `cross join lateral generate_series`
    que fatiava a janela `start_time`–`end_time` pela duração do serviço; passa a usar
    `start_time` como âncora direta de cada slot (uma linha de `availability_rules` =
    um horário).
  - Converte as linhas existentes (janelas 09:00–18:00) em uma linha por hora, para não
    perder a disponibilidade já cadastrada na migração.
  - Mantém intocados: filtro de passado, `time_off`, overlap com bookings ativos,
    `grant execute ... to anon, authenticated`.

## Non-goals

- Alterar `end_time`/o `check (end_time > start_time)` da tabela — continua existindo,
  só deixa de ser usado pela RPC (grava-se `start_time + 1h` por convenção).
- Qualquer mudança na UI do admin (isso é K-B2).

## Dependencies / blockers

- Nenhuma.

## Test plan

| Level | File | Intent |
|-------|------|--------|
| Manual | SQL Editor do Supabase | `select * from get_available_slots(<service_id>, now(), now() + interval '7 days')` antes e depois da migração, saída colada nas Notes |

## Verification & Acceptance Criteria

- [x] Saída da RPC documentada em `## Notes` (operador confirmou a migração aplicada;
      verificado nesta sessão contra o Supabase real via REST)
- [x] `Verification: none` declarado aqui, antes de qualquer código (satisfeito)
- [x] Status setado para `review` em `backlog.md` e neste arquivo (mesmo commit)
- [x] `SPEC.md` compilado e atual (`python scripts/megaplan/compile_spec.py K-B1`)

## Traceability

- Glossary: [[Grade de horários (weekday slot grid)]]
- ADR: —
- Related items: K-B2, K-B3, K-B4, K-B5

## Notes

Decisão registrada no plano aprovado: manter janela + campo "passo" foi descartado —
deixaria a grade implícita e sem poder pular um horário no meio do dia.

### K-B1.B1 — `generate_series` não aceita `time` sem overload
- **Severidade:** alta (bloqueava a migração inteira)
- **Arquivo:** `docs/database/migrations/109_slot_grid.sql`
- **Sintoma:** operador rodou a migração no SQL Editor e recebeu
  `ERROR: 42883: function generate_series(time without time zone, time without time
  zone, interval) does not exist`
- **Causa:** o passo 1 (conversão das janelas antigas em uma linha por hora) chamava
  `generate_series(w.start_time, w.end_time - interval '1 hour', interval '1 hour')`
  diretamente sobre colunas `time` — Postgres só tem overload de `generate_series` para
  `timestamp`/`timestamptz`/`numeric`, não para `time`.
- **Fix:** ancorar os dois limites numa data fixa arbitrária (`date '2000-01-01' +
  w.start_time` / `... + w.end_time`) antes de chamar `generate_series`, e manter o
  `::time` já existente na projeção para descartar a data — o passo 2 (a RPC em si) não
  usava `generate_series` sobre `time` e não foi afetado.
- **Verificação:** operador reaplicou `109_slot_grid.sql` corrigido no SQL Editor;
  confirmado nesta sessão via REST contra o Supabase real (ver Notes abaixo).
- **Status:** corrigido e verificado.

**Drift resolvido (2026-08-27):** o operador já tinha rodado `109_slot_grid.sql` no SQL
Editor do Supabase (este ambiente não tem `psql`/CLI, então a aplicação em si foi
sempre manual — só a *verificação* estava pendente). Confirmado nesta sessão via REST
contra o Supabase real:

- `availability_rules` já está no formato de uma linha por horário (ex.: segunda com
  linhas de 09:00–10:00, 10:00–11:00, ... 19:00–20:00; terça só com 09/11/13/15,
  refletindo a grade que a Camila configurou depois).
- `get_available_slots(<service_id>, now(), now()+7d)` responde slots batendo
  exatamente com essas linhas (ex.: 2026-08-28 e 2026-08-29 com um slot por hora
  09:00–18:00, sem fatiar nem pular).

O bug K-B1.B1 (`generate_series` sem overload pra `time`, ver acima) foi corrigido e o
operador reaplicou a migração corrigida — a saída confirmada acima já é da versão
corrigida.
