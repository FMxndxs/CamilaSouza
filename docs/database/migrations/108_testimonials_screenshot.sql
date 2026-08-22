-- ============================================================
-- J-B15 — Depoimentos podem ser texto+estrela OU captura de tela do WhatsApp
-- ============================================================
-- A Camila pediu para poder publicar depoimentos reais em dois formatos: o
-- texto com nota de estrelas que já existe, ou uma captura de tela de uma
-- conversa de WhatsApp. Todo depoimento precisa ter pelo menos um dos dois.
alter table testimonials
  add column if not exists screenshot_url text;

alter table testimonials
  alter column body drop not null;

alter table testimonials
  add constraint testimonials_body_or_screenshot
  check (body is not null or screenshot_url is not null);
