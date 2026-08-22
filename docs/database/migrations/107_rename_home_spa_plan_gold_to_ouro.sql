-- ============================================================
-- J-B9 — Plano Home Spa "GOLD" renomeado para "OURO" (3x/semana)
-- ============================================================
-- Briefing "Método Renata França.docx" (2026-08-22) pede o plano de 60
-- minutos como "OURO", com frequência de 3x/semana (antes 2x). O plano
-- DIAMANTE (90min, 2x/semana) não muda.
--
-- 101_camila_domain.sql já foi aplicado em produção — não editamos o seed
-- original, apenas corrigimos a linha existente via UPDATE idempotente.
update home_spa_plans
set
  name = 'OURO',
  frequency_per_week = 3,
  description = 'Sessão semanal de 60 minutos, três vezes por semana'
where name = 'GOLD';
