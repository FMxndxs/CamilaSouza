import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.camilasouzaestetica.com.br';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/agendamento/', '/api/', '/_next/', '/public/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
