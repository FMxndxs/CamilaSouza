export const STATUS_LABELS: Record<string, string> = {
  pending_confirmation: 'Aguardando Confirmação',
  confirmed: 'Confirmado',
  cancelled: 'Cancelado',
  no_show: 'Não Compareceu',
  done: 'Concluído',
};

export const STATUS_BADGE_COLORS: Record<string, string> = {
  pending_confirmation: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  no_show: 'bg-orange-100 text-orange-800',
  done: 'bg-blue-100 text-blue-800',
};
