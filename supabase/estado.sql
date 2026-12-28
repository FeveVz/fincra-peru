-- MiPropiedad.pe: estado comercial (disponible, separada, vendida) y fecha de venta.
-- Una vendida se muestra 90 días con el sello y luego sale de la web.
-- Pegar en Supabase > SQL Editor > Run. Se puede correr más de una vez.
alter table public.properties
  add column if not exists estado text not null default 'disponible';
alter table public.properties
  add column if not exists vendida_en timestamptz;

alter table public.properties drop constraint if exists properties_estado_check;
alter table public.properties
  add constraint properties_estado_check check (estado in ('disponible', 'separada', 'vendida'));
