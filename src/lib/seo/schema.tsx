/**
 * JSON-LD schema builder for SEO
 * Generates structured data for HealthAndBeautyBusiness schema.org type
 */

export function generateBusinessSchema(): Record<string, unknown> {
  const businessName = 'Camila Souza — Método Renata França';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.camilasouzaestetica.com.br';
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '5512988578076';

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'HealthAndBeautyBusiness',
    'name': businessName,
    'description': 'Especialista em pré e pós-operatório corporal e facial, com atendimento em clínica e Home Spa em São José dos Campos e Jacareí.',
    'url': siteUrl,
    'telephone': `+55${whatsappNumber}`,
    'image': `${siteUrl}/img/brand/logo-05.png`,
    'address': [
      {
        '@type': 'PostalAddress',
        'addressLocality': 'São José dos Campos',
        'addressRegion': 'SP',
        'addressCountry': 'BR',
        'streetAddress': '[Endereço da clínica — a ser preenchido por Camila]',
      },
      {
        '@type': 'PostalAddress',
        'addressLocality': 'Jacareí',
        'addressRegion': 'SP',
        'addressCountry': 'BR',
        'streetAddress': '[Home Spa — atendimento em domicílio]',
      },
    ],
    'sameAs': [
      'https://www.instagram.com/camilapupila_renatafrancaa',
      `https://wa.me/${whatsappNumber}`,
    ],
    'priceRange': '$$',
    'knowsAbout': [
      'Método Renata França',
      'Drenagem Linfática',
      'Massagem Modeladora',
      'Pré-operatório',
      'Pós-operatório',
    ],
  };

  return schema;
}

/**
 * Generate LocalBusiness schema (alternative/simpler)
 */
export function generateLocalBusinessSchema(): Record<string, unknown> {
  const businessName = 'Camila Souza';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.camilasouzaestetica.com.br';
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '5512988578076';

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    'name': businessName,
    'image': `${siteUrl}/img/brand/logo-05.png`,
    'description': 'Especialista em Método Renata França — pré e pós-operatório corporal e facial',
    'address': {
      '@type': 'PostalAddress',
      'addressLocality': 'São José dos Campos',
      'addressRegion': 'SP',
      'addressCountry': 'BR',
    },
    'telephone': `+55${whatsappNumber}`,
    'url': siteUrl,
    'sameAs': [
      'https://www.instagram.com/camilapupila_renatafrancaa',
    ],
  };

  return schema;
}

/**
 * Component to render JSON-LD schema in a page
 * Must be used in a server component (in the <head>)
 * Usage: <SchemaScript schema={generateBusinessSchema()} />
 */
interface SchemaScriptProps {
  schema: Record<string, unknown>;
}

export function SchemaScript({ schema }: SchemaScriptProps) {
  const jsonString = JSON.stringify(schema);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonString }}
    />
  );
}
