-- MiPropiedad.pe: 4 proyectos de MUESTRA para ver la web con contenido.
-- Pegar en Supabase > SQL Editor > Run. Salen en la web con la etiqueta «Muestra».
-- Para quitarlos cuando estén los reales:  delete from public.properties where slug like 'demo-%';

insert into public.properties
  (title, slug, description, property_type, department, province, district, zone,
   area_total, area_front, price, precio_m2, trust_score, status_legal,
   urban_services, features, featured, active)
values
  ('Residencial Los Viñedos', 'demo-los-vinedos',
   'Lotes residenciales cerca de la ciudad, con vías afirmadas y área verde. Proyecto de muestra.',
   'terreno', 'Ica', 'Ica', 'Subtanjalla', 'Norte',
   120, 8, 36000, 300, 80, 'Saneado',
   '{"agua":"Por conectar","luz":"Por conectar","desague":"Por conectar"}',
   '["Área verde","Vías afirmadas","Cerca a la ciudad"]', true, true),
  ('Condominio Huacachina Park', 'demo-huacachina-park',
   'Lotes en condominio cerrado con portón de ingreso. Proyecto de muestra.',
   'terreno', 'Ica', 'Ica', 'Ica', 'Sur',
   150, 10, 52500, 350, 75, 'Saneado',
   '{"agua":"Disponible","luz":"Disponible","desague":"Por conectar"}',
   '["Condominio cerrado","Portón de ingreso","Parque central"]', true, true),
  ('Lotes Valle Dorado', 'demo-valle-dorado',
   'Lotes de inversión en zona de expansión. Proyecto de muestra.',
   'terreno', 'Ica', 'Ica', 'La Tinguiña', 'Este',
   200, 10, 30000, 150, 60, 'En Trámite',
   '{"agua":"Por conectar","luz":"Por conectar","desague":"Por conectar"}',
   '["Zona de expansión","Lotes amplios"]', false, true),
  ('Casas Parcona Norte', 'demo-parcona-norte',
   'Casas de un piso listas para habitar. Proyecto de muestra.',
   'casa', 'Ica', 'Ica', 'Parcona', 'Norte',
   90, 6, 145000, 1611, 85, 'Saneado',
   '{"agua":"Disponible","luz":"Disponible","desague":"Disponible"}',
   '["Lista para habitar","2 dormitorios","Cochera"]', false, true)
on conflict (slug) do nothing;
