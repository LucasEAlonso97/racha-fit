-- =====================================================================
-- Racha · Avisos del grupo (notificaciones push)
-- =====================================================================
--
-- Correr en Supabase → SQL Editor ANTES de mergear. Se puede correr
-- más de una vez.
--
-- Qué hace:
--  1. Una "bandeja de salida" (push_outbox) donde la base anota los
--     avisos a mandar. La función send-scheduled-notifications (la que
--     ya corre cada 5 minutos) los manda y los marca.
--  2. Disparadores que anotan avisos cuando:
--       - alguien del grupo carga una actividad,
--       - te reaccionan, te comentan o te mandan un empujoncito
--         (se enganchan a social_notifications, lo que ya ve Novedades),
--       - alguien se suma a tu grupo.
--  3. Tres interruptores nuevos en notification_preferences para que
--     cada uno apague lo que no quiera.
--
-- Si algo falla adentro de un disparador, NO frena la acción original
-- (cargar, reaccionar, etc.): el aviso simplemente no se anota.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Preferencias
-- ---------------------------------------------------------------------

alter table public.notification_preferences
  add column if not exists notify_group_activity boolean not null default true,
  add column if not exists notify_social boolean not null default true,
  add column if not exists notify_joined boolean not null default true;

-- ---------------------------------------------------------------------
-- 2. Bandeja de salida
-- ---------------------------------------------------------------------

create table if not exists public.push_outbox (
  id bigint generated always as identity primary key,
  recipient_user_id uuid not null
    references auth.users (id) on delete cascade,
  kind text not null
    check (kind in ('group_activity', 'reaction', 'comment', 'nudge', 'joined')),
  actor_name text,
  title text not null,
  body text not null,
  url text not null default '/',
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  status text
);

create index if not exists push_outbox_pending_idx
  on public.push_outbox (created_at)
  where processed_at is null;

create index if not exists push_outbox_recipient_idx
  on public.push_outbox (recipient_user_id, processed_at desc);

-- Solo la función (service role) la lee y la escribe.
alter table public.push_outbox enable row level security;
revoke all on public.push_outbox from anon, authenticated;

-- ---------------------------------------------------------------------
-- Ayudante: primer nombre de alguien (o "Alguien").
-- ---------------------------------------------------------------------

create or replace function public.push_first_name(p_user_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    nullif(split_part(trim(p.name), ' ', 1), ''),
    'Alguien'
  )
  from (select 1) _
  left join public.profiles p on p.id = p_user_id;
$$;

revoke all on function public.push_first_name(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 3a. Alguien del grupo cargó una actividad
-- ---------------------------------------------------------------------

create or replace function public.queue_push_group_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_sport text;
  v_group text;
  v_what text;
begin
  begin
    -- Solo actividades de hoy o ayer (no cargas viejas ni recuperadas
    -- con comodín).
    if new.activity_date < (now() at time zone 'America/Argentina/Buenos_Aires')::date - 1
       or coalesce((to_jsonb(new) ->> 'recovered_with_wildcard')::boolean, false)
    then
      return new;
    end if;

    v_name := public.push_first_name(new.user_id);
    v_sport := coalesce(nullif(to_jsonb(new) ->> 'custom_name', ''), new.type::text);
    v_what := case
      when v_sport is null or v_sport = 'Otra' then 'una actividad'
      else lower(v_sport)
    end;

    select g.name into v_group
    from public.groups g
    where g.id = new.group_id;

    insert into public.push_outbox (recipient_user_id, kind, actor_name, title, body)
    select
      gm.user_id,
      'group_activity',
      v_name,
      coalesce(v_group, 'Racha'),
      v_name || ' sumó ' || v_what
        || coalesce(' · ' || new.duration || ' min', '')
        || ' 🔥 ¿Y vos?'
    from public.group_members gm
    where gm.group_id = new.group_id
      and gm.user_id <> new.user_id;
  exception when others then
    raise warning 'queue_push_group_activity: %', sqlerrm;
  end;

  return new;
end;
$$;

drop trigger if exists activities_queue_push on public.activities;

create trigger activities_queue_push
  after insert on public.activities
  for each row
  execute function public.queue_push_group_activity();

-- ---------------------------------------------------------------------
-- 3b. Reacciones, comentarios y empujoncitos
--     (todo lo que ya aparece en Novedades)
-- ---------------------------------------------------------------------

create or replace function public.queue_push_social()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_type text;
  v_body text;
begin
  begin
    v_type := new.type::text;

    if new.recipient_user_id is null
       or new.recipient_user_id = new.actor_user_id
       or v_type not in ('reaction', 'comment', 'nudge')
    then
      return new;
    end if;

    v_name := public.push_first_name(new.actor_user_id);

    v_body := case v_type
      when 'reaction' then v_name || ' reaccionó ' || coalesce(new.emoji, '🔥') || ' a tu actividad'
      when 'comment' then v_name || ' comentó tu actividad 💬'
      else v_name || ' te mandó un empujoncito 👀 ¿Hoy te movés?'
    end;

    insert into public.push_outbox (recipient_user_id, kind, actor_name, title, body)
    values (new.recipient_user_id, v_type, v_name, 'Racha', v_body);
  exception when others then
    raise warning 'queue_push_social: %', sqlerrm;
  end;

  return new;
end;
$$;

drop trigger if exists social_notifications_queue_push on public.social_notifications;

create trigger social_notifications_queue_push
  after insert on public.social_notifications
  for each row
  execute function public.queue_push_social();

-- ---------------------------------------------------------------------
-- 3c. Alguien se sumó a tu grupo
-- ---------------------------------------------------------------------

create or replace function public.queue_push_joined()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_group text;
begin
  begin
    v_name := public.push_first_name(new.user_id);

    select g.name into v_group
    from public.groups g
    where g.id = new.group_id;

    insert into public.push_outbox (recipient_user_id, kind, actor_name, title, body)
    select
      gm.user_id,
      'joined',
      v_name,
      coalesce(v_group, 'Racha'),
      v_name || ' se sumó a ' || coalesce(v_group, 'tu grupo') || ' 👋'
    from public.group_members gm
    where gm.group_id = new.group_id
      and gm.user_id <> new.user_id;
  exception when others then
    raise warning 'queue_push_joined: %', sqlerrm;
  end;

  return new;
end;
$$;

drop trigger if exists group_members_queue_push on public.group_members;

create trigger group_members_queue_push
  after insert on public.group_members
  for each row
  execute function public.queue_push_joined();

revoke all on function public.queue_push_group_activity() from public, anon, authenticated;
revoke all on function public.queue_push_social() from public, anon, authenticated;
revoke all on function public.queue_push_joined() from public, anon, authenticated;

commit;
