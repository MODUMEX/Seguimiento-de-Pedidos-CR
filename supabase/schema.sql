-- Seguimiento de pedidos: tabla y seguridad.
-- Pégalo completo en Supabase → SQL Editor → New query → Run.
-- Si tu dominio no es modumex.com, cámbialo en las 4 políticas de abajo.

create table if not exists public.pedidos (
  id          uuid primary key default gen_random_uuid(),
  expediente  text,
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now(),
  updated_by  text
);

create index if not exists pedidos_expediente_idx on public.pedidos (expediente);

-- Fecha de última modificación automática
create or replace function public.pedidos_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists pedidos_touch on public.pedidos;
create trigger pedidos_touch before insert or update on public.pedidos
for each row execute function public.pedidos_touch();

-- Seguridad: solo usuarios con sesión iniciada y correo del dominio de la empresa
alter table public.pedidos enable row level security;

drop policy if exists "leer pedidos"     on public.pedidos;
drop policy if exists "crear pedidos"    on public.pedidos;
drop policy if exists "editar pedidos"   on public.pedidos;
drop policy if exists "eliminar pedidos" on public.pedidos;

create policy "leer pedidos" on public.pedidos for select to authenticated
  using (lower(auth.jwt() ->> 'email') like '%@modumex.com');

create policy "crear pedidos" on public.pedidos for insert to authenticated
  with check (lower(auth.jwt() ->> 'email') like '%@modumex.com');

create policy "editar pedidos" on public.pedidos for update to authenticated
  using (lower(auth.jwt() ->> 'email') like '%@modumex.com')
  with check (lower(auth.jwt() ->> 'email') like '%@modumex.com');

create policy "eliminar pedidos" on public.pedidos for delete to authenticated
  using (lower(auth.jwt() ->> 'email') like '%@modumex.com');

-- Cambios en vivo entre usuarios
do $$ begin
  alter publication supabase_realtime add table public.pedidos;
exception when duplicate_object then null; end $$;
