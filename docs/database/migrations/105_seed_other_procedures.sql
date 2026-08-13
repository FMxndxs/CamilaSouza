-- ============================================================
-- I-B26 — "Outros procedimentos" como serviços agendáveis
-- ============================================================
-- Os 5 procedimentos abaixo existiam apenas como texto fixo em /servicos
-- (OTHER_PROCEDURES) e não podiam ser agendados. Este seed os promove a
-- serviços reais na tabela `services`, idempotente via `on conflict (slug)`.
--
-- price_from fica null: Camila ajusta o valor real depois em /admin/servicos.
-- allows_home_spa = false para todos: nenhum é hoje oferecido em domicílio.
-- sort_order continua a sequência do seed original (101_camila_domain.sql, 1-8).
insert into services (name, slug, description, duration_min, price_from, allows_home_spa, sort_order) values
  ('Limpeza de pele', 'limpeza-de-pele', 'Higienização profunda com extração de impurezas, deixando a pele do rosto renovada e equilibrada.', 60, null, false, 9),
  ('Peeling de diamante', 'peeling-de-diamante', 'Microesfoliação que renova a textura da pele, atenua manchas e estimula a produção de colágeno.', 60, null, false, 10),
  ('Pós-Operatório Facial', 'pos-operatorio-facial', 'Protocolo de drenagem e cuidados específicos para recuperação pós-cirúrgica no rosto, respeitando as orientações médicas.', 60, null, false, 11),
  ('Atendimento para gestante', 'atendimento-gestante', 'Massagens e drenagem adaptadas para cada trimestre, aliviando inchaço e tensões da gestação com total segurança.', 60, null, false, 12),
  ('Tratamento para linfedema e lipedema', 'linfedema-lipedema', 'Terapia especializada para estimular a circulação linfática e reduzir o desconforto associado a essas condições.', 60, null, false, 13)
  on conflict (slug) do nothing;
