-- =====================================================================
-- Héroes de la Rutina — base de datos en Supabase
-- Cómo usarlo: Supabase → tu proyecto → SQL Editor → New query → pega todo esto → Run.
--
-- Cada familia guarda su juego (misiones, niveles, avatares, semanas) en una fila.
-- La tabla NO se puede leer directamente con la anon key: solo a través de las dos
-- funciones de abajo, que piden el código y la contraseña de la familia.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.familias (
  codigo      text primary key,
  clave_hash  text not null,
  data        jsonb not null default '{}'::jsonb,
  creada      timestamptz not null default now(),
  actualizada timestamptz not null default now()
);

alter table public.familias enable row level security;
-- Sin políticas: nadie puede hacer select/insert/update directo con la anon key.
revoke all on table public.familias from anon, authenticated;

-- Leer el juego de una familia (devuelve null si la familia aún no existe)
create or replace function public.cargar_familia(p_codigo text, p_clave text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare r public.familias;
begin
  select * into r from public.familias where codigo = lower(trim(p_codigo));
  if not found then
    return null;
  end if;
  if r.clave_hash <> crypt(p_clave, r.clave_hash) then
    raise exception 'Contraseña de familia incorrecta';
  end if;
  return jsonb_build_object('data', r.data, 'actualizada', r.actualizada);
end;
$$;

-- Guardar el juego (la primera vez crea la familia con esa contraseña)
create or replace function public.guardar_familia(p_codigo text, p_clave text, p_data jsonb)
returns timestamptz
language plpgsql
security definer
set search_path = public, extensions
as $$
declare r public.familias; t timestamptz := now();
begin
  if length(trim(p_codigo)) < 3 or length(p_clave) < 6 then
    raise exception 'Código (mín. 3) o contraseña (mín. 6) demasiado cortos';
  end if;
  if pg_column_size(p_data) > 2000000 then
    raise exception 'Datos demasiado grandes';
  end if;
  select * into r from public.familias where codigo = lower(trim(p_codigo)) for update;
  if not found then
    insert into public.familias (codigo, clave_hash, data, actualizada)
    values (lower(trim(p_codigo)), crypt(p_clave, gen_salt('bf')), p_data, t);
  else
    if r.clave_hash <> crypt(p_clave, r.clave_hash) then
      raise exception 'Contraseña de familia incorrecta';
    end if;
    update public.familias set data = p_data, actualizada = t where codigo = r.codigo;
  end if;
  return t;
end;
$$;

revoke all on function public.cargar_familia(text, text) from public;
revoke all on function public.guardar_familia(text, text, jsonb) from public;
grant execute on function public.cargar_familia(text, text) to anon, authenticated;
grant execute on function public.guardar_familia(text, text, jsonb) to anon, authenticated;
