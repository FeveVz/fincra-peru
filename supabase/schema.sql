-- MiPropiedad.pe: tabla de propiedades. Pegar en Supabase > SQL Editor > Run.
create extension if not exists pgcrypto;

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  operation_type text not null default 'venta',
  property_type text not null,
  department text not null,
  province text not null,
  district text not null,
  address text,
  latitude double precision,
  longitude double precision,
  zone text,
  area_total double precision not null,
  area_built double precision,
  area_front double precision,
  fondo double precision,
  zonificacion text,
  price double precision not null,
  precio_m2 double precision not null,
  trust_score integer not null default 50,
  papeles_revisados_en date,
  status_legal text not null default 'En Trámite',
  cargas_legales text,
  impuesto_predial double precision,
  certificado_busqueda text,
  fecha_tasacion timestamptz,
  comparison_market double precision,
  urban_services text not null default '{}',
  dormitorios integer,
  banos integer,
  estacionamiento integer,
  pisos integer,
  ano_construccion integer,
  material_construccion text,
  image_url text,
  image_gallery text not null default '[]',
  kuula_url text,
  drone_video_url text,
  features text not null default '[]',
  featured boolean not null default false,
  active boolean not null default true,
  estado text not null default 'disponible' check (estado in ('disponible', 'separada', 'vendida')),
  vendida_en timestamptz,
  views integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists properties_updated_at on public.properties;
create trigger properties_updated_at before update on public.properties
for each row execute function public.set_updated_at();

-- Seguridad: con la clave pública solo se leen propiedades activas.
-- Crear, editar y borrar solo desde el servidor (SUPABASE_SECRET_KEY).
alter table public.properties enable row level security;
drop policy if exists "lectura publica de activas" on public.properties;
create policy "lectura publica de activas" on public.properties
  for select to anon, authenticated using (active = true);
