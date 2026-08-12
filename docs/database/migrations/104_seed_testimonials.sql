-- ═══════════════════════════════════════════════════════════════
-- 104_seed_testimonials.sql
--
-- Contexto: os 4 depoimentos reais exibidos no site (extraídos de
-- camilasouzametodorenatafranca.lovable.app/#depoimentos) só existiam como
-- fallback estático em src/lib/supabase/fallback-data.ts. Nunca tinham sido
-- gravados na tabela `testimonials`, então a aba /admin/depoimentos aparecia
-- vazia — Camila não conseguia ver nem alterar o que já está publicado.
--
-- Idempotente: cada insert é condicionado a "não existe ainda um depoimento
-- com este customer_name", para poder rodar de novo sem duplicar linhas.
-- ═══════════════════════════════════════════════════════════════

insert into testimonials (customer_name, body, rating, service_id, is_published, sort_order)
select 'Tainara M.',
       'Fiz drenagem linfática com a Camila e o resultado foi impressionante logo na primeira sessão. O inchaço diminuiu visivelmente e me senti muito mais leve. Ela é extremamente profissional, atenciosa e o ambiente é acolhedor. Já é minha terapeuta fixa para sempre.',
       5, null, true, 1
where not exists (
  select 1 from testimonials where customer_name = 'Tainara M.'
);

insert into testimonials (customer_name, body, rating, service_id, is_published, sort_order)
select 'Fernanda R.',
       'Passei por cirurgia e precisei de acompanhamento de pós-operatório. A Camila foi fundamental na minha recuperação — comprometida, técnica impecável e super atenciosa em cada sessão. Resultado muito além do esperado. Indico de olhos fechados para qualquer pós-cirúrgico.',
       5, null, true, 2
where not exists (
  select 1 from testimonials where customer_name = 'Fernanda R.'
);

insert into testimonials (customer_name, body, rating, service_id, is_published, sort_order)
select 'Isabela C.',
       'Adoro o atendimento Home Spa da Camila! É uma comodidade incrível receber o Método Renata França em casa, com todo o profissionalismo de uma clínica. Ela chega pontual, organiza tudo e o resultado é o mesmo de sempre: perfeito. Recomendo para quem preza por conforto e qualidade.',
       5, null, true, 3
where not exists (
  select 1 from testimonials where customer_name = 'Isabela C.'
);

insert into testimonials (customer_name, body, rating, service_id, is_published, sort_order)
select 'Juliana P.',
       'Já faz dois anos que sou cliente da Camila e nunca me decepcionei. O Método Renata França nas mãos dela é outro nível — ela conhece profundamente a técnica e aplica com cuidado e precisão em cada ponto. Meu corpo mudou muito e minha autoestima foi junto. Melhor investimento que já fiz.',
       5, null, true, 4
where not exists (
  select 1 from testimonials where customer_name = 'Juliana P.'
);
