/**
 * Cria (ou reaproveita) um usuário no Supabase Auth e o registra em `admin_users`.
 * Reutilizável na troca de credenciais na entrega final (Camila em vez de Felipe).
 *
 * Uso: npx ts-node scripts/create-admin-user.ts <email> <senha>
 * Requer NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente.
 */
import { createClient } from '@supabase/supabase-js';

async function main() {
  const [email, password] = process.argv.slice(2);
  if (!email || !password) {
    console.error('Uso: npx ts-node scripts/create-admin-user.ts <email> <senha>');
    process.exit(1);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    console.error('Faltam NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY no ambiente.');
    process.exit(1);
  }

  const supabase = createClient(url, serviceRoleKey);

  const { data: existing } = await supabase.auth.admin.listUsers();
  let userId = existing.users.find((u) => u.email === email)?.id;

  if (!userId) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) throw error;
    userId = data.user.id;
    console.log(`Usuário criado: ${email} (${userId})`);
  } else {
    console.log(`Usuário já existia: ${email} (${userId})`);
  }

  const { error: adminError } = await supabase
    .from('admin_users')
    .upsert({ user_id: userId });
  if (adminError) throw adminError;

  console.log('admin_users atualizado — login de admin liberado.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
