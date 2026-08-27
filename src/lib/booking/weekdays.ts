// Índice = `weekday` de `availability_rules`/`extract(dow from ...)` no Postgres
// (0=domingo). Usado no admin (disponibilidade, série recorrente) — mantém os
// dois lugares em sincronia com a convenção do banco.
export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
