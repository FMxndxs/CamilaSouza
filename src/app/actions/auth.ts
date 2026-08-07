'use server';

import { checkRateLimit } from '@/lib/security/rateLimit';
import { getClientIp } from '@/lib/security/clientIp';

/**
 * Server Action: rate-limit login attempts on /admin/login by IP — a bot
 * hitting the URL directly and brute-forcing credentials gets slowed down
 * before it ever reaches Supabase Auth.
 */
export async function checkAdminLoginRateLimit(): Promise<{
  allowed: boolean;
  retryAfterSeconds?: number;
}> {
  const clientIp = await getClientIp();
  return checkRateLimit(`admin-login:${clientIp}`, 5, 10 * 60 * 1000);
}
