/**
 * Formata um preço em reais no padrão pt-BR ("R$ 150,00").
 * Único formatador de preço do projeto — reusado no card de serviço (Etapa 1
 * do agendamento) e na mensagem de WhatsApp enviada a Camila.
 */
export function formatPriceBRL(price: number): string {
  return `R$ ${price.toFixed(2).replace('.', ',')}`;
}
