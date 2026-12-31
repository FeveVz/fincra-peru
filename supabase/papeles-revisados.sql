-- MiPropiedad.pe: día en que se revisaron los papeles. Vacío = los declara el dueño (la web no muestra puntaje).
-- Pegar en Supabase > SQL Editor > Run. Se puede correr más de una vez.
alter table public.properties add column if not exists papeles_revisados_en date;
