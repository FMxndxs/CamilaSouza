-- ============================================================
-- J-B8 — "Outros serviços" do briefing "Método Renata França" viram
-- serviços agendáveis
-- ============================================================
-- O briefing (Método Renata França.docx, 2026-08-22) lista tratamentos
-- complementares em "Outros serviços". A maioria já existia como serviço
-- agendável (Limpeza de pele, Peeling, Pós-Operatório, Atendimento para
-- gestante, Tratamento para linfedema/lipedema — ver 101/105). Este seed
-- adiciona os 3 que ainda não existiam: Ventosaterapia, Microagulhamento
-- (facial e capilar) e Máscara Led.
--
-- price_from fica null: Camila ajusta o valor real depois em /admin/servicos.
-- allows_home_spa = false para todos: nenhum é hoje oferecido em domicílio.
-- sort_order continua a sequência do seed anterior (105_seed_other_procedures.sql, 9-13).
insert into services (name, slug, description, duration_min, price_from, allows_home_spa, sort_order) values
  ('Ventosaterapia', 'ventosaterapia', 'Terapia com ventosas que estimula a circulação, alivia tensões musculares e auxilia na redução de medidas.', 60, null, false, 14),
  ('Microagulhamento', 'microagulhamento', 'Microagulhamento facial e capilar: estimula a produção de colágeno e melhora a textura da pele ou o couro cabeludo.', 60, null, false, 15),
  ('Máscara Led', 'mascara-led', 'Fototerapia com máscara de Led para revitalizar a pele do rosto, de acordo com o comprimento de onda indicado.', 60, null, false, 16)
  on conflict (slug) do nothing;
