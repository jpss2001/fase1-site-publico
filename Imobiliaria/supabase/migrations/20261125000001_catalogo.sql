-- Catálogo público: imobiliária (configuração), empreendimentos, imóveis e fotos.
-- RLS em todas as tabelas. Público (anon/authenticated) só lê o que está publicado.
-- Não há policies de escrita: só a chave de serviço escreve nesta fase.

create type public.development_kind as enum ('residencial', 'comercial');
create type public.property_type as enum (
  'apartamento', 'casa', 'terreno', 'sala_comercial', 'loja', 'galpao', 'cobertura'
);
create type public.property_status as enum ('pronto', 'na_planta', 'em_construcao');

create table public.agencies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  logo_url text,
  primary_color text,
  secondary_color text,
  phone text,
  whatsapp text,
  email text,
  address text,
  about_text text,
  privacy_text text,
  terms_text text,
  created_at timestamptz not null default now()
);

create table public.developments (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete restrict,
  slug text not null,
  name text not null,
  kind public.development_kind not null,
  description text,
  city text,
  neighborhood text,
  address text,
  expected_delivery date,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  unique (agency_id, slug)
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete restrict,
  development_id uuid references public.developments(id) on delete set null,
  slug text not null,
  title text not null,
  description text,
  type public.property_type not null,
  status public.property_status not null,
  price numeric(14,2) not null check (price >= 0),
  city text not null,
  neighborhood text not null,
  address text,
  lat double precision,
  lng double precision,
  bedrooms int not null default 0 check (bedrooms >= 0),
  bathrooms int not null default 0 check (bathrooms >= 0),
  parking_spots int not null default 0 check (parking_spots >= 0),
  area_m2 numeric(10,2) check (area_m2 >= 0),
  featured boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, slug)
);

create table public.property_photos (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete restrict,
  property_id uuid not null references public.properties(id) on delete cascade,
  storage_path text not null,
  position int not null default 0,
  alt text
);

create index properties_search_idx on public.properties (agency_id, published, city, neighborhood);
create index properties_price_idx on public.properties (price);
create index properties_created_at_idx on public.properties (created_at);
create index properties_development_idx on public.properties (development_id);
create index property_photos_property_idx on public.property_photos (property_id, position);
create index developments_agency_idx on public.developments (agency_id, published);

-- updated_at automático
create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger properties_set_updated_at
  before update on public.properties
  for each row execute function public.set_updated_at();

-- RLS
alter table public.agencies enable row level security;
alter table public.developments enable row level security;
alter table public.properties enable row level security;
alter table public.property_photos enable row level security;

create policy "agencies: leitura pública"
  on public.agencies for select to anon, authenticated
  using (true);

create policy "developments: leitura pública dos publicados"
  on public.developments for select to anon, authenticated
  using (published = true);

create policy "properties: leitura pública dos publicados"
  on public.properties for select to anon, authenticated
  using (published = true);

create policy "property_photos: leitura pública de imóveis publicados"
  on public.property_photos for select to anon, authenticated
  using (exists (
    select 1 from public.properties p
    where p.id = property_photos.property_id and p.published = true
  ));

-- Bucket público de fotos (leitura pública por URL; escrita só com chave de serviço)
insert into storage.buckets (id, name, public)
values ('property-photos', 'property-photos', true)
on conflict (id) do nothing;
