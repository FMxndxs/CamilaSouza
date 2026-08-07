-- ═══════════════════════════════════════════════════════════════
-- 103: Endurecimento de RLS — I-B19
-- ═══════════════════════════════════════════════════════════════
--
-- `time_off` tinha uma policy de SELECT público (`using (true)`) que expõe
-- `reason` (texto livre da folga) a qualquer um com a anon key. Nenhum
-- caminho do app precisa disso: a checagem de disponibilidade pública passa
-- pelo RPC `get_available_slots` (SECURITY DEFINER, já bypassa RLS) e o
-- painel admin usa `admin all time_off`. Remover a policy pública restaura
-- o mesmo nível de acesso das outras tabelas operacionais (admin-only).
--
-- Aplicar manualmente no SQL Editor do Supabase (mesmo processo das
-- migrations anteriores — não há CLI neste projeto).

drop policy if exists "public read time_off" on time_off;

-- Nenhuma policy nova é necessária: "admin all time_off" (101_camila_domain.sql)
-- já cobre select/insert/update/delete para quem está em admin_users.
