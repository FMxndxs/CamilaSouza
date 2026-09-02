import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Não expor "X-Powered-By: Next.js" — informação de framework não precisa ser pública.
  poweredByHeader: false,
  images: {
    // Sem isso, next/image bloqueia qualquer imagem fora do domínio local —
    // as fotos de Antes & Depois enviadas pelo admin (Supabase Storage,
    // bucket "before-after") ficam com ícone quebrado no site público.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            // CSP: allow self + Google Fonts (served via next/font, so mostly self)
            // Next.js requires 'unsafe-inline' for its own scripts in some cases,
            // so we keep it pragmatic for compatibility with next/font and dynamic styles.
            // challenges.cloudflare.com: script-src carrega o widget do Turnstile (anti-bot
            // do agendamento/contato), frame-src permite o iframe do desafio em si — sem os
            // dois, o widget nunca renderiza e a validação falha sem exibir nenhum campo.
            // Frame-ancestors: DENY (redundant with X-Frame-Options but explicit)
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https:; frame-src https://challenges.cloudflare.com; frame-ancestors 'none';",
          },
        ],
      },
      // Exclude rate-limited endpoints from public caching to avoid serving stale rate-limit responses
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
