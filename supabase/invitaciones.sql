-- Copia de la migración "crear_invitaciones" aplicada en el proyecto "fierro" de Supabase.
create table public.invitaciones (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('cuenta', 'clave')),
  hash text not null unique check (hash ~ '^[0-9a-f]{64}$'),
  nombre text not null default '' check (length(nombre) <= 40),
  user_id uuid references auth.users(id) on delete cascade,
  creada timestamptz not null default now(),
  vence timestamptz not null,
  usada timestamptz,
  check (tipo = 'cuenta' or user_id is not null)
);
comment on table public.invitaciones is 'Fierro: links de un solo uso para crear una cuenta o elegir otra contraseña. Se guarda la huella del código, no el código. Solo la usa la función "cuentas".';
create index invitaciones_user_id on public.invitaciones (user_id);
alter table public.invitaciones enable row level security; -- sin políticas a propósito: desde la app nadie la lee directo
revoke all on public.invitaciones from anon, authenticated;
grant select, insert, update, delete on public.invitaciones to service_role;
-- Quien administra tiene {"admin": true} en auth.users.raw_app_meta_data (esa parte no la puede editar cada usuario).
