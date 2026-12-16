-- =====================================================================
-- Runki — base de datos en Supabase (cuentas de papás con correo)
-- Cómo usarlo: Supabase → tu proyecto → SQL Editor → New query → pega todo → Run.
--
-- Cada cuenta (papá o mamá) guarda el juego de su familia en UNA fila.
-- Con RLS, cada usuario solo puede leer y escribir SU fila.
-- =====================================================================

create table if not exists public.runki_juegos (
  user_id    uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint runki_data_tamano check (pg_column_size(data) < 2000000)
);

alter table public.runki_juegos enable row level security;

drop policy if exists "leer mi juego" on public.runki_juegos;
drop policy if exists "crear mi juego" on public.runki_juegos;
drop policy if exists "actualizar mi juego" on public.runki_juegos;
drop policy if exists "borrar mi juego" on public.runki_juegos;

create policy "leer mi juego" on public.runki_juegos
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear mi juego" on public.runki_juegos
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "actualizar mi juego" on public.runki_juegos
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "borrar mi juego" on public.runki_juegos
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on table public.runki_juegos from anon;
grant select, insert, update, delete on table public.runki_juegos to authenticated;

-- ---------------------------------------------------------------------
-- (Opcional) Limpieza de la versión anterior con "código de familia".
-- Descomenta estas líneas solo si ya no las usas:
-- drop function if exists public.cargar_familia(text, text);
-- drop function if exists public.guardar_familia(text, text, jsonb);
-- drop table if exists public.familias;
-- ---------------------------------------------------------------------
