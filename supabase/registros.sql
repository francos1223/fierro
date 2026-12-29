-- Copia de la migración "crear_registros" aplicada en el proyecto "fierro" de Supabase.
create table public.registros (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (length(id) between 1 and 80),
  ts bigint not null check (ts > 0),
  datos jsonb check (pg_column_size(datos) < 200000),
  primary key (user_id, id)
);
comment on table public.registros is 'Fierro: una fila para la rutina y una por entrenamiento. datos null = borrado. ts = hora del cambio en el dispositivo.';
alter table public.registros enable row level security;
revoke all on public.registros from anon, authenticated;
grant select, insert, update on public.registros to authenticated;
create policy "ver lo propio" on public.registros for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear lo propio" on public.registros for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cambiar lo propio" on public.registros for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create function public.gana_el_mas_nuevo() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.ts <= old.ts then return null; end if;
  return new;
end $$;
revoke execute on function public.gana_el_mas_nuevo() from public, anon, authenticated;
create trigger gana_el_mas_nuevo before update on public.registros for each row execute function public.gana_el_mas_nuevo();
