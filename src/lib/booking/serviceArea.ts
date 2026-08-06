/**
 * Área de atendimento do Home Spa — mesmas cidades seedadas em
 * `settings.service_area` (docs/database/migrations/101_camila_domain.sql).
 * Duplicado aqui em vez de buscado do banco porque `settings` não tem RLS
 * pública (só admin) e esta é apenas uma checagem branda de UI, não uma
 * validação de segurança — se a área mudar, atualizar aqui e na migration.
 */
const SERVICE_AREA_CITIES = ['são josé dos campos', 'jacareí'];

function normalize(city: string): string {
  return city
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export function isInServiceArea(city: string): boolean {
  if (!city.trim()) return false;
  const normalized = normalize(city);
  return SERVICE_AREA_CITIES.some((area) => normalize(area) === normalized);
}
