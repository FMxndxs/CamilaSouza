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

- [ ] Saída da RPC documentada antes/depois em `## Notes` — **pendente do operador**;
      até isso acontecer, o requisito de evidência do `Verification: none` (AGENTS.md)
      não está satisfeito de verdade, só declarado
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
- **Verificação:** não pôde ser reexecutada neste ambiente (sem `psql`/CLI, ver drift
  abaixo) — pendente o operador rodar `109_slot_grid.sql` de novo no SQL Editor.
- **Status:** fix aplicado no arquivo; validação real ainda pendente do operador.

**Drift documentado:** este ambiente não tem `psql`/Supabase CLI instalado, então a
migração não pôde ser aplicada nem validada contra o Supabase real (mesmo gap já
registrado em Cycle I — "execução end-to-end pendente", ver memória operacional
`project_setup_progress`). O arquivo `109_slot_grid.sql` está pronto e revisado; falta
o operador colar no SQL Editor do Supabase e rodar:

```sql
-- Antes de aplicar 109, capturar o estado atual para comparação:
select * from get_available_slots('<service_id>', now(), now() + interval '7 days');
-- Aplicar 109_slot_grid.sql, então repetir a mesma query e comparar.
```

Marcado `review` (não `done`) por essa pendência — a lógica de código está completa e
foi revisada linha a linha contra o comportamento anterior (mesmos filtros de
`time_off`/bookings, só a origem do `slot_start` muda), mas review humano com dados
reais ainda não aconteceu.
