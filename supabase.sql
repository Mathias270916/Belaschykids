-- Ejecuta todo este archivo en Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  name text not null,
  specs text default '',
  color text default '',
  size text default '',
  price numeric(12,2) not null default 0 check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.store_settings (
  id integer primary key check (id = 1),
  background text not null default 'white' check (background in ('white','pink','black')),
  background_image text
);
insert into public.store_settings (id,background) values (1,'white')
on conflict (id) do nothing;

alter table public.products enable row level security;
alter table public.store_settings enable row level security;

drop policy if exists "Catálogo público visible" on public.products;
create policy "Catálogo público visible" on public.products
for select to anon, authenticated using (active = true);

drop policy if exists "Apariencia pública visible" on public.store_settings;
create policy "Apariencia pública visible" on public.store_settings
for select to anon, authenticated using (true);

-- Las escrituras solo se realizan desde las funciones privadas de Vercel
-- usando SUPABASE_SERVICE_ROLE_KEY. Nunca pongas esa clave en el navegador.

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('catalog-images','catalog-images',true,5242880,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public=true,file_size_limit=5242880,
allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif'];

drop policy if exists "Imágenes públicas visibles" on storage.objects;
create policy "Imágenes públicas visibles" on storage.objects
for select to anon, authenticated using (bucket_id = 'catalog-images');

-- No se habilita subida pública: Vercel genera URLs firmadas solo tras validar la clave admin.
