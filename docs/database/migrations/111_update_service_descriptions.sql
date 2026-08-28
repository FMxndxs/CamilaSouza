-- Update service card descriptions for Drenagem Linfática, Miracle Touch and Miracle Face.

update services
set description = 'Técnica de drenagem que estimula a circulação, reduz o inchaço e promove uma sensação de leveza e bem-estar.'
where slug = 'drenagem-linfatica';

update services
set description = 'Técnica de massagem que drena e modela ao mesmo tempo, fazendo uma lipoescultura manual imediata.'
where slug = 'miracle-touch';

update services
set description = 'Massagem facial com efeito lifting imediato, elimina papada, melhora olheiras e define contorno facial.'
where slug = 'miracle-face';
