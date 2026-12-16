-- =====================================================================
-- Runix — notificaciones push (correr en Supabase → SQL Editor)
-- 1) Tablas: celulares con avisos, registro anti-repetidos y claves privadas
-- 2) Funciones para que la app registre/quite su celular
-- 3) Envío automático cada minuto (pg_cron + pg_net) a la función runix-push
-- =====================================================================

-- 1) Celulares que reciben avisos (uno por "endpoint" del navegador)
create table if not exists public.runix_push (
  endpoint    text primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  p256dh      text not null,
  auth        text not null,
  is_parent   boolean not null default false,        -- avisos para papás en este celular
  profile_ids text[]  not null default '{}',         -- hijos con recordatorios en este celular
  tz          text not null default 'America/Mexico_City',
  updated_at  timestamptz not null default now()
);
alter table public.runix_push enable row level security;
drop policy if exists "ver mis celulares" on public.runix_push;
create policy "ver mis celulares" on public.runix_push for select to authenticated using ((select auth.uid()) = user_id);
revoke all on table public.runix_push from anon;
grant select on table public.runix_push to authenticated;

-- Registro para no mandar el mismo recordatorio dos veces (solo la función lo usa)
create table if not exists public.runix_push_log (
  key     text primary key,
  sent_at timestamptz not null default now()
);
alter table public.runix_push_log enable row level security;
revoke all on table public.runix_push_log from anon, authenticated;

-- Claves VAPID y secreto del cron: los crea la función la primera vez (nadie los copia a mano)
create table if not exists public.runix_private (
  key   text primary key,
  value jsonb not null
);
alter table public.runix_private enable row level security;
revoke all on table public.runix_private from anon, authenticated;

-- Permisos para la función (rol de servicio). En proyectos nuevos de Supabase no se dan solos.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.runix_private  to service_role;
grant select, insert, update, delete on table public.runix_push_log to service_role;
grant select, insert, update, delete on table public.runix_push     to service_role;
grant select on table public.runix_juegos to service_role;

-- 2) Registrar / quitar el celular actual (siempre a nombre de quien tiene la sesión)
create or replace function public.runix_push_register(p_endpoint text, p_p256dh text, p_auth text, p_is_parent boolean, p_profile_ids text[], p_tz text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Inicia sesión para activar avisos'; end if;
  insert into public.runix_push (endpoint, user_id, p256dh, auth, is_parent, profile_ids, tz, updated_at)
  values (p_endpoint, auth.uid(), p_p256dh, p_auth, coalesce(p_is_parent, false), coalesce(p_profile_ids, '{}'), coalesce(nullif(p_tz, ''), 'America/Mexico_City'), now())
  on conflict (endpoint) do update set user_id = auth.uid(), p256dh = excluded.p256dh, auth = excluded.auth,
    is_parent = excluded.is_parent, profile_ids = excluded.profile_ids, tz = excluded.tz, updated_at = now();
end $$;

create or replace function public.runix_push_unregister(p_endpoint text)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.runix_push where endpoint = p_endpoint and user_id = auth.uid();
end $$;

revoke all on function public.runix_push_register(text, text, text, boolean, text[], text) from public, anon;
revoke all on function public.runix_push_unregister(text) from public, anon;
grant execute on function public.runix_push_register(text, text, text, boolean, text[], text) to authenticated;
grant execute on function public.runix_push_unregister(text) to authenticated;

-- 3) Cada minuto: la base llama a la función para mandar recordatorios de tareas, tiempo y fin de semana
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;
select cron.unschedule('runix-push-cada-minuto') where exists (select 1 from cron.job where jobname = 'runix-push-cada-minuto');
select cron.schedule('runix-push-cada-minuto', '* * * * *', $cron$
  select net.http_post(
    url := 'https://noytllrmdnstmnsoimfs.supabase.co/functions/v1/runix-push',
    headers := jsonb_build_object('Content-Type', 'application/json',
                                  'x-cron-secret', coalesce((select value->>'secret' from public.runix_private where key = 'cron'), '')),
    body := '{"cron":true}'::jsonb,
    timeout_milliseconds := 20000
  );
$cron$);
