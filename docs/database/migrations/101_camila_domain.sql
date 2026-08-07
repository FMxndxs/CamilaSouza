-- ============================================================
-- CamilaSouza — Domínio de estética (agenda, serviços, prova social, Home Spa)
-- Adaptado de FMxndxs/TattooRepo 100_tattoo_domain.sql
-- Executar no SQL Editor do Supabase APÓS o schema base.
-- Fonte da verdade da agenda: este banco. Google Calendar é espelho.
-- ============================================================

create extension if not exists "uuid-ossp";
create extension if not exists btree_gist; -- para EXCLUDE constraint anti-double-booking

-- ─── SERVIÇOS (tipos de sessão estética) ─────────────────────
create table services (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  description text,
  duration_min int not null default 60,          -- duração do slot (em minutos)
  price_from numeric(10,2),                       -- "a partir de" (informativo, pode ser null)
  allows_home_spa boolean not null default false,-- se o serviço pode ser feito em Home Spa
  indications text[],                             -- indicações do serviço (array de strings)
  contraindications text[],                       -- contraindicações do serviço (array de strings)
  is_active boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ─── REGRAS DE DISPONIBILIDADE (semanais recorrentes) ────────
create table availability_rules (
  id uuid primary key default uuid_generate_v4(),
  weekday int not null check (weekday between 0 and 6), -- 0=domingo ... 6=sábado
  start_time time not null,
  end_time time not null,
  is_active boolean default true,
  check (end_time > start_time)
);

-- ─── BLOQUEIOS PONTUAIS (folgas/feriados) ────────────────────
create table time_off (
  id uuid primary key default uuid_generate_v4(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text,
  check (ends_at > starts_at)
);

-- ─── AGENDAMENTOS ────────────────────────────────────────────
create table bookings (
  id uuid primary key default uuid_generate_v4(),
  service_id uuid references services(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  notes text,
  location text not null check (location in ('clinic','home_spa')), -- clínica ou Home Spa
  address jsonb,                                   -- endereço para Home Spa (rua, número, bairro, cidade, notas)
  status text not null default 'pending_confirmation'
    check (status in ('pending_confirmation','confirmed','cancelled','no_show','done')),
  hold_expires_at timestamptz,                    -- pending expira em 30min se não confirmar
  gcal_event_id text,                              -- id do evento espelhado no Google Calendar
  manage_token uuid not null default uuid_generate_v4(), -- link público de gestão
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  check (ends_at > starts_at)
);

create index bookings_starts_at_idx on bookings (starts_at);
create index bookings_manage_token_idx on bookings (manage_token);

-- Anti double-booking: nenhum par de bookings ATIVOS pode sobrepor no tempo.
-- Ativo = confirmed, done ou pending_confirmation (independente de expiração —
-- o predicado do índice precisa ser IMMUTABLE, então não pode chamar now()).
-- createBooking() expira holds vencidos (pending_confirmation → cancelled)
-- antes de cada inserção, então um hold estourado deixa de contar aqui logo
-- antes da próxima tentativa de reserva no mesmo horário.
alter table bookings add constraint bookings_no_overlap
  exclude using gist (
    tstzrange(starts_at, ends_at) with &&
  ) where (
    status in ('confirmed','done','pending_confirmation')
  );

-- ─── ANTES & DEPOIS (galeria de resultados com consentimento) ────
create table before_after (
  id uuid primary key default uuid_generate_v4(),
  service_id uuid references services(id) on delete restrict,
  image_before text not null,                      -- URL da imagem antes
  image_after text not null,                       -- URL da imagem depois
  caption text,                                    -- descrição/caption do antes e depois
  session_label text,                              -- rótulo (ex: "1ª sessão", "Resultado final")
  consent_signed boolean not null default false,   -- cliente assinou consentimento?
  consent_date date,                               -- data da assinatura do consentimento
  is_published boolean not null default false,     -- publicar na galeria?
  sort_order int default 0,
  created_at timestamptz default now(),
  -- CRÍTICO: publicar EXIGE consentimento assinado e datado (trava LGPD no banco)
  check (is_published = false or (consent_signed = true and consent_date is not null))
);

-- ─── DEPOIMENTOS (testimonials de clientes) ──────────────────
create table testimonials (
  id uuid primary key default uuid_generate_v4(),
  customer_name text not null,
  body text not null,                              -- texto do depoimento
  rating int check (rating between 1 and 5),      -- nota de 1 a 5 estrelas
  service_id uuid references services(id) on delete set null, -- serviço (opcional)
  is_published boolean not null default false,     -- publicar no site?
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ─── PROMOÇÕES ───────────────────────────────────────────────
create table promotions (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  image_url text,
  valid_from date,
  valid_until date,
  is_active boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ─── PLANOS HOME SPA ──────────────────────────────────────────
create table home_spa_plans (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,                       -- ex: "GOLD", "DIAMANTE"
  duration_min int not null,                       -- duração em minutos (ex: 60, 90)
  frequency_per_week int not null,                 -- frequência semanal (ex: 2)
  description text,                                -- descrição do plano
  price numeric(10,2),                             -- preço mensal (pode ser null, preenchido no admin)
  is_active boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ─── CONFIGURAÇÕES ───────────────────────────────────────────
create table if not exists settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

insert into settings (key, value) values
  ('cancellation_policy', '{"refundable_hours_before": 72, "reschedule_hours_before": 48, "max_reschedules": 1}'),
  ('service_area', '["São José dos Campos", "Jacareí"]'),
  ('whatsapp_number', '"5512988578076"')
  on conflict (key) do nothing;

-- ─── TRIGGER para updated_at ────────────────────────────────
-- Função não herdada de um "schema base" (este repo não tem um) — definida
-- aqui mesmo, idempotente via create or replace.
create or replace function update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger bookings_updated_at
  before update on bookings
  for each row execute function update_updated_at();

-- ============================================================
-- RLS (Row Level Security)
-- ============================================================
alter table services          enable row level security;
alter table availability_rules enable row level security;
alter table time_off          enable row level security;
alter table bookings          enable row level security;
alter table before_after      enable row level security;
alter table testimonials      enable row level security;
alter table promotions        enable row level security;
alter table home_spa_plans    enable row level security;
alter table settings          enable row level security;

-- Leitura pública do que o site mostra
create policy "public read services"         on services          for select using (is_active = true);
create policy "public read availability"     on availability_rules for select using (is_active = true);
create policy "public read time_off"         on time_off          for select using (true);
create policy "public read before_after"     on before_after      for select using (is_published = true);
create policy "public read testimonials"     on testimonials      for select using (is_published = true);
create policy "public read promotions"       on promotions        for select using (is_active = true);
create policy "public read home_spa_plans"   on home_spa_plans    for select using (is_active = true);

-- Bookings: SEM acesso público direto (nem select nem insert).
-- Criação passa por Server Action usando service role.
-- Gestão pública é feita por RPC SECURITY DEFINER via manage_token.

-- ============================================================
-- Admin: quem é admin, de fato
-- ============================================================
-- CRÍTICO: `auth.role() = 'authenticated'` NÃO é uma verificação de admin —
-- é verdadeiro para QUALQUER usuário logado, e o Supabase permite cadastro
-- público por padrão. Sem esta tabela, qualquer pessoa que se cadastrasse
-- via API (usando a anon key, que é pública por design) ganharia acesso de
-- admin a bookings, dados de clientes e settings. `admin_users` restringe o
-- "admin all" às contas explicitamente autorizadas.
create table admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

alter table admin_users enable row level security;
-- Ninguém lê/escreve outras linhas de admin_users via API pública — só a
-- service role (painel do Supabase ou script do operador) insere o user_id
-- da Camila depois que ela criar a própria conta em Authentication > Users.
create policy "no public write to admin_users" on admin_users for all using (false);
-- Excecão: o próprio usuário pode ler SÓ a própria linha — necessário para o
-- gate de admin em src/middleware.ts (usa a anon key com a sessão do usuário,
-- não a service role) decidir se libera /admin/*. Sem isto, todo admin real
-- é redirecionado para "/" mesmo com credenciais corretas.
create policy "own admin row select" on admin_users for select using (auth.uid() = user_id);

-- Admin (autenticado E presente em admin_users) faz tudo
create policy "admin all services"         on services          for all using (exists (select 1 from admin_users where user_id = auth.uid()));
create policy "admin all availability"     on availability_rules for all using (exists (select 1 from admin_users where user_id = auth.uid()));
create policy "admin all time_off"         on time_off          for all using (exists (select 1 from admin_users where user_id = auth.uid()));
create policy "admin all bookings"         on bookings          for all using (exists (select 1 from admin_users where user_id = auth.uid()));
create policy "admin all before_after"     on before_after      for all using (exists (select 1 from admin_users where user_id = auth.uid()));
create policy "admin all testimonials"     on testimonials      for all using (exists (select 1 from admin_users where user_id = auth.uid()));
create policy "admin all promotions"       on promotions        for all using (exists (select 1 from admin_users where user_id = auth.uid()));
create policy "admin all home_spa_plans"   on home_spa_plans    for all using (exists (select 1 from admin_users where user_id = auth.uid()));
create policy "admin all settings"         on settings          for all using (exists (select 1 from admin_users where user_id = auth.uid()));

-- ============================================================
-- RPC: slots disponíveis para um serviço num intervalo de datas
-- Gera slots a partir das availability_rules, remove time_off e bookings ativos.
-- SECURITY DEFINER: roda com privilégios do dono (lê bookings sob RLS bypass),
-- mas só devolve horários LIVRES — nunca dados de clientes.
-- ============================================================
create or replace function get_available_slots(
  p_service_id uuid,
  p_from timestamptz,
  p_to   timestamptz
)
returns table (slot_start timestamptz, slot_end timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_duration int;
  v_step interval;
begin
  select duration_min into v_duration from services where id = p_service_id and is_active = true;
  if v_duration is null then return; end if;
  v_step := make_interval(mins => v_duration);

  return query
  with days as (
    select generate_series(date_trunc('day', p_from), date_trunc('day', p_to), interval '1 day') as day
  ),
  candidate_slots as (
    select
      gs as slot_start,
      gs + v_step as slot_end
    from days d
    join availability_rules r
      on r.is_active and r.weekday = extract(dow from d.day)::int
    cross join lateral generate_series(
      d.day + r.start_time,
      d.day + r.end_time - v_step,
      v_step
    ) as gs
  )
  select c.slot_start, c.slot_end
  from candidate_slots c
  where c.slot_start >= greatest(p_from, now())
    and c.slot_end <= p_to
    -- não conflita com folgas
    and not exists (
      select 1 from time_off t
      where tstzrange(t.starts_at, t.ends_at) && tstzrange(c.slot_start, c.slot_end)
    )
    -- não conflita com bookings ativos (confirmado ou pending não expirado)
    and not exists (
      select 1 from bookings b
      where (b.status in ('confirmed','done')
             or (b.status = 'pending_confirmation' and b.hold_expires_at > now()))
        and tstzrange(b.starts_at, b.ends_at) && tstzrange(c.slot_start, c.slot_end)
    )
  order by c.slot_start;
end;
$$;

grant execute on function get_available_slots(uuid, timestamptz, timestamptz) to anon, authenticated;

-- ============================================================
-- RPC: gestão pública de booking via manage_token (cancelar/remarcar)
-- Retorna dados mínimos do booking; escrita validada no app.
-- ============================================================
create or replace function get_booking_by_token(p_token uuid)
returns table (
  id uuid, service_name text, starts_at timestamptz, ends_at timestamptz,
  status text, customer_name text, location text
)
language sql
security definer
set search_path = public
as $$
  select b.id, s.name, b.starts_at, b.ends_at, b.status, b.customer_name, b.location
  from bookings b join services s on s.id = b.service_id
  where b.manage_token = p_token;
$$;

grant execute on function get_booking_by_token(uuid) to anon, authenticated;

-- ============================================================
-- SEED INICIAL — Serviços Camila Souza (Método Renata França)
-- ============================================================
insert into services (name, slug, description, duration_min, price_from, allows_home_spa, sort_order) values
  ('Drenagem Linfática', 'drenagem-linfatica', 'Massagem de drenagem para reduzir inchaço e ativar circulação', 60, null, true, 1),
  ('Miracle Touch', 'miracle-touch', 'Técnica Método Renata França para o rosto, com resultado imediato', 60, null, false, 2),
  ('Miracle Face', 'miracle-face', 'Protocolo facial completo com técnicas avançadas', 60, null, false, 3),
  ('Modeladora', 'modeladora', 'Massagem modeladora para reduzir medidas e celulite', 60, null, true, 4),
  ('Relaxante', 'relaxante', 'Massagem relaxante para alívio de tensão muscular', 60, null, true, 5),
  ('Pré-Operatório', 'pre-operatorio', 'Preparação estética antes de procedimentos cirúrgicos', 60, null, false, 6),
  ('Pós-Operatório', 'pos-operatorio', 'Acompanhamento estético pós-cirúrgico para melhor recuperação', 60, null, false, 7),
  ('Home Spa', 'home-spa', 'Atendimento exclusivo em sua casa — escolha o serviço e faça um plano', 60, null, true, 8)
  on conflict (slug) do nothing;

-- ============================================================
-- SEED INICIAL — Planos Home Spa
-- ============================================================
insert into home_spa_plans (name, duration_min, frequency_per_week, description, is_active, sort_order) values
  ('GOLD', 60, 2, 'Sessão semanal de 60 minutos, duas vezes por semana', true, 1),
  ('DIAMANTE', 90, 2, 'Sessão estendida de 90 minutos, duas vezes por semana', true, 2)
  on conflict (name) do nothing;

-- ============================================================
-- SEED INICIAL — Disponibilidade padrão (segunda a sábado, 9h-18h)
-- ============================================================
insert into availability_rules (weekday, start_time, end_time) values
  (1,'09:00','18:00'),
  (2,'09:00','18:00'),
  (3,'09:00','18:00'),
  (4,'09:00','18:00'),
  (5,'09:00','18:00'),
  (6,'09:00','18:00')
  on conflict do nothing;
