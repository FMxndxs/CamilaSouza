-- ============================================================
-- 110_recurrence.sql — Cycle K (K-B4)
-- Agrupa os bookings gerados de uma vez para um cliente com dia/horário fixo
-- (ex.: Cliente 1, toda terça 9h, até completar 10 sessões). Não há tabela de
-- pacote — a série é só um agrupamento de bookings comuns, cada um editável
-- isoladamente (ver glossário: Série recorrente).
-- Executar no SQL Editor do Supabase APÓS 101..109.
-- ============================================================

alter table bookings add column if not exists recurrence_group_id uuid;

create index if not exists bookings_recurrence_group_idx
  on bookings (recurrence_group_id)
  where recurrence_group_id is not null;
