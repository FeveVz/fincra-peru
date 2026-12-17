-- MiPropiedad.pe: estado comercial de cada propiedad (disponible, separada, vendida).
-- Pegar en Supabase > SQL Editor > Run. Se puede correr más de una vez.
alter table public.properties
  add column if not exists estado text not null default 'disponible';

alter table public.properties drop constraint if exists properties_estado_check;
alter table public.properties
  add constraint properties_estado_check check (estado in ('disponible', 'separada', 'vendida'));
