import 'server-only';

/**
 * Verifica um token do Cloudflare Turnstile no endpoint siteverify.
 * Sem `TURNSTILE_SECRET_KEY` configurada (fase de testes local), a verificação
 * é ignorada e o honeypot + rate limit seguem como única defesa — mesmo
 * comportamento documentado em G-B1 antes da chave real existir.
 */
export async function verifyTurnstileToken(token: string | undefined, ip: string): Promise<boolean> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;
  if (!secretKey) {
    return true;
  }

  if (!token) {
    return false;
  }

  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: secretKey, response: token, remoteip: ip }),
    });
    const result = (await response.json()) as { success: boolean };
    return result.success;
  } catch (err) {
    console.warn('Turnstile verification unavailable:', err);
    return true;
  }
}
