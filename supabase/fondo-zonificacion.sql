-- MiPropiedad.pe: fondo (metros) y zonificación del terreno.
-- Pegar en Supabase > SQL Editor > Run. Se puede correr más de una vez.
alter table public.properties add column if not exists fondo double precision;
alter table public.properties add column if not exists zonificacion text;
