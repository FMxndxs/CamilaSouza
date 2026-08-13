/**
 * Verifica se dois intervalos de tempo (em epoch ms) se sobrepõem.
 * Único predicado de overlap do projeto — reusado na checagem de conflito
 * com o Google Agenda e no filtro do carrinho de agendamento (client-side).
 */
export function intervalsOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && aEnd > bStart;
}
