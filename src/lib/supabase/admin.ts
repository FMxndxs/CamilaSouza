import 'server-only';

import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

/**
 * Cliente Supabase com a service-role key — ignora RLS.
 *
 * Uso restrito a escritas de `bookings` feitas por visitantes sem sessão
 * (agendar/cancelar/remarcar por `manage_token`): não há usuário autenticado
 * para uma policy de RLS reconhecer, então a tabela não tem (e não deve
 * ganhar) policy de `anon` — o bypass acontece aqui, no server, nunca no
 * browser. `server-only` garante que isso nunca entra no bundle do cliente.
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });
}
