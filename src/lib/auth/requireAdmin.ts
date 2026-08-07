import 'server-only';

import { createClient } from '@/lib/supabase/server';

/**
 * Cliente Supabase autenticado, só se a sessão pertencer a um admin —
 * mesma checagem de `src/middleware.ts` (getUser() + linha em `admin_users`),
 * repetida aqui porque o middleware só protege NAVEGAÇÃO de páginas
 * `/admin/*`; as server actions em `src/lib/admin/actions.ts` são endpoints
 * POST invocáveis direto, independentemente da rota visitada.
 *
 * Retorna `null` em qualquer caso de não-admin — cada action já trata
 * `!supabase` como "operação indisponível", então nenhuma chamada precisa
 * de um novo branch: troque `await createClient()` por
 * `await requireAdminClient()` e o guard existente cobre o resto.
 */
export async function requireAdminClient() {
  const supabase = await createClient();
  if (!supabase) return null;

  // IMPORTANTE: nunca getSession() aqui — getUser() revalida com o servidor.
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!adminRow) return null;

  return supabase;
}
