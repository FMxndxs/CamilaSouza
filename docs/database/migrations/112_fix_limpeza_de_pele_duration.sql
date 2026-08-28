-- Fix duration for Limpeza de pele: actual service length is 90 min, not 60.

update services
set duration_min = 90
where slug = 'limpeza-de-pele';
