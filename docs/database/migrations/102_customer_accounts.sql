-- ============================================================
-- CamilaSouza — Contas de cliente (Cycle I)
-- Executar no SQL Editor do Supabase APÓS 101_camila_domain.sql.
-- Adaptado de FMxndxs/imagination3D (profiles + handle_new_user trigger),
-- sem o campo is_admin do repo de referência — admin continua sendo a
-- whitelist `admin_users` já criada em 101_camila_domain.sql.
-- ============================================================

-- ─── PERFIS (dados da conta, 1:1 com auth.users) ─────────────
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  phone text not null default '',
  address jsonb,                                   -- endereço padrão para Home Spa (opcional)
  created_at timestamptz default now()
);

alter table profiles enable row level security;

-- Dona lê e edita só o próprio perfil.
create policy "own profile select" on profiles for select using (auth.uid() = id);
create policy "own profile update" on profiles for update using (auth.uid() = id);

-- ─── TRIGGER: cria o profile automaticamente no cadastro ─────
-- SECURITY DEFINER porque a inserção ocorre antes de haver sessão/RLS válida
-- para o novo usuário (o próprio auth.users insert dispara isto).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, first_name, last_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'first_name', ''),
    coalesce(new.raw_user_meta_data->>'last_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── BOOKINGS: vincular a uma conta (opcional — guest continua sem) ──
alter table bookings add column user_id uuid references auth.users(id) on delete set null;

-- Dona lê os próprios bookings (admin já tem "admin all bookings" de 101).
create policy "own bookings select" on bookings for select using (auth.uid() = user_id);
