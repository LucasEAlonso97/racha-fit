-- =====================================================================
-- Racha · Mascota del grupo, modo pausa y propósito del año
-- =====================================================================
--
-- Correr en Supabase → SQL Editor ANTES de mergear. Se puede correr
-- más de una vez. Requiere 20261219120000_avisos_del_grupo.sql.
--
--  1. MASCOTA: cada grupo elige una (Saturnino, Carpi, Yagua o Pingo)
--     y le pone nombre. Crece con cada día que alguien se mueve.
--  2. MODO PAUSA: vacaciones o lesión. La racha no se corta. Hasta 14
--     días seguidos y 30 días por año.
--  3. PROPÓSITO DEL AÑO: una frase; el grupo puede alentar con 💪
--     (y al dueño le llega un aviso).
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- Ayudante: ¿estas dos personas comparten algún grupo?
-- (security definer para no chocar con las políticas de group_members)
-- ---------------------------------------------------------------------

create or replace function public.racha_shares_group(p_a uuid, p_b uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select p_a = p_b or exists (
    select 1
    from public.group_members a
    join public.group_members b on b.group_id = a.group_id
    where a.user_id = p_a
      and b.user_id = p_b
  );
$$;

revoke all on function public.racha_shares_group(uuid, uuid) from public, anon;
grant execute on function public.racha_shares_group(uuid, uuid) to authenticated;

create or replace function public.racha_today()
returns date
language sql
stable
as $$
  select (now() at time zone 'America/Argentina/Buenos_Aires')::date;
$$;

-- =====================================================================
-- 1. MASCOTA DEL GRUPO
-- =====================================================================

alter table public.groups
  add column if not exists pet_species text
    check (pet_species in ('saturnino', 'carpi', 'yagua', 'pingo')),
  add column if not exists pet_name text
    check (char_length(pet_name) between 1 and 20),
  add column if not exists pet_chosen_at timestamptz;

-- Cualquier integrante puede elegirla o cambiarla. El progreso no se
-- pierde al cambiar de animal o de nombre.
create or replace function public.set_group_pet(
  p_group_id uuid,
  p_species text,
  p_name text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := nullif(trim(p_name), '');
begin
  if not exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = auth.uid()
  ) then
    raise exception 'No sos parte de este grupo.';
  end if;

  if p_species not in ('saturnino', 'carpi', 'yagua', 'pingo') then
    raise exception 'Esa mascota no existe.';
  end if;

  if v_name is null or char_length(v_name) > 20 then
    raise exception 'El nombre tiene que tener entre 1 y 20 letras.';
  end if;

  update public.groups
  set pet_species = p_species,
      pet_name = v_name,
      pet_chosen_at = coalesce(pet_chosen_at, now())
  where id = p_group_id;
end;
$$;

revoke all on function public.set_group_pet(uuid, text, text) from public, anon;
grant execute on function public.set_group_pet(uuid, text, text) to authenticated;

-- Cuánto creció: días-persona con actividad desde que se eligió.
create or replace function public.group_pet_progress(p_group_id uuid)
returns integer
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_since date;
  v_count integer;
begin
  if not exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = auth.uid()
  ) then
    return 0;
  end if;

  select (pet_chosen_at at time zone 'America/Argentina/Buenos_Aires')::date
  into v_since
  from public.groups
  where id = p_group_id;

  if v_since is null then
    return 0;
  end if;

  select count(*) into v_count
  from (
    select distinct a.user_id, a.activity_date
    from public.activities a
    where a.group_id = p_group_id
      and a.activity_date >= v_since
  ) d;

  return coalesce(v_count, 0);
end;
$$;

revoke all on function public.group_pet_progress(uuid) from public, anon;
grant execute on function public.group_pet_progress(uuid) to authenticated;

-- =====================================================================
-- 2. MODO PAUSA
-- =====================================================================

create table if not exists public.user_pauses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  kind text not null check (kind in ('vacation', 'injury')),
  starts_on date not null,
  ends_on date not null,
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on),
  check (ends_on - starts_on <= 13)
);

create index if not exists user_pauses_user_idx
  on public.user_pauses (user_id, ends_on desc);

alter table public.user_pauses enable row level security;

drop policy if exists "user_pauses_select_group" on public.user_pauses;
create policy "user_pauses_select_group"
  on public.user_pauses for select
  to authenticated
  using (public.racha_shares_group(auth.uid(), user_id));

-- Sin insert/update/delete directos: solo por las funciones (validan
-- los límites).
revoke all on public.user_pauses from anon;
revoke insert, update, delete on public.user_pauses from authenticated;
grant select on public.user_pauses to authenticated;

-- Días de pausa usados en el año (de hoy).
create or replace function public.pause_days_used(p_user_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(sum(
    least(ends_on, make_date(extract(year from public.racha_today())::int, 12, 31))
    - greatest(starts_on, make_date(extract(year from public.racha_today())::int, 1, 1))
    + 1
  ), 0)::int
  from public.user_pauses
  where user_id = p_user_id
    and ends_on >= make_date(extract(year from public.racha_today())::int, 1, 1)
    and starts_on <= make_date(extract(year from public.racha_today())::int, 12, 31);
$$;

revoke all on function public.pause_days_used(uuid) from public, anon;

create or replace function public.pause_days_left()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select greatest(0, 30 - public.pause_days_used(auth.uid()));
$$;

revoke all on function public.pause_days_left() from public, anon;
grant execute on function public.pause_days_left() to authenticated;

create or replace function public.start_pause(p_kind text, p_ends_on date)
returns public.user_pauses
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := public.racha_today();
  v_days integer;
  v_left integer;
  v_row public.user_pauses;
begin
  if auth.uid() is null then
    raise exception 'Tenés que iniciar sesión.';
  end if;

  if p_kind not in ('vacation', 'injury') then
    raise exception 'Tipo de pausa inválido.';
  end if;

  if exists (
    select 1 from public.user_pauses
    where user_id = auth.uid() and ends_on >= v_today
  ) then
    raise exception 'Ya estás en pausa.';
  end if;

  if p_ends_on < v_today then
    raise exception 'La fecha de vuelta no puede ser anterior a hoy.';
  end if;

  v_days := p_ends_on - v_today + 1;

  if v_days > 14 then
    raise exception 'La pausa puede durar hasta 14 días.';
  end if;

  v_left := 30 - public.pause_days_used(auth.uid());

  if v_days > v_left then
    raise exception 'Este año te quedan % días de pausa.', greatest(v_left, 0);
  end if;

  insert into public.user_pauses (user_id, kind, starts_on, ends_on)
  values (auth.uid(), p_kind, v_today, p_ends_on)
  returning * into v_row;

  return v_row;
end;
$$;

revoke all on function public.start_pause(text, date) from public, anon;
grant execute on function public.start_pause(text, date) to authenticated;

-- Volver antes: la pausa termina ayer (hoy ya cuenta normal).
create or replace function public.end_pause()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := public.racha_today();
begin
  delete from public.user_pauses
  where user_id = auth.uid()
    and starts_on >= v_today;

  update public.user_pauses
  set ends_on = v_today - 1
  where user_id = auth.uid()
    and ends_on >= v_today
    and starts_on < v_today;
end;
$$;

revoke all on function public.end_pause() from public, anon;
grant execute on function public.end_pause() to authenticated;

-- =====================================================================
-- 3. PROPÓSITO DEL AÑO
-- =====================================================================

create table if not exists public.yearly_goals (
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  year integer not null check (year between 2026 and 2100),
  goal text not null check (char_length(trim(goal)) between 1 and 120),
  updated_at timestamptz not null default now(),
  primary key (user_id, year)
);

alter table public.yearly_goals enable row level security;

drop policy if exists "yearly_goals_select_group" on public.yearly_goals;
create policy "yearly_goals_select_group"
  on public.yearly_goals for select
  to authenticated
  using (public.racha_shares_group(auth.uid(), user_id));

drop policy if exists "yearly_goals_write_own" on public.yearly_goals;
create policy "yearly_goals_write_own"
  on public.yearly_goals for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

revoke all on public.yearly_goals from anon;
grant select, insert, update, delete on public.yearly_goals to authenticated;

create table if not exists public.yearly_goal_cheers (
  goal_user_id uuid not null,
  year integer not null,
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (goal_user_id, year, user_id),
  foreign key (goal_user_id, year)
    references public.yearly_goals (user_id, year) on delete cascade
);

alter table public.yearly_goal_cheers enable row level security;

drop policy if exists "yearly_goal_cheers_select_group" on public.yearly_goal_cheers;
create policy "yearly_goal_cheers_select_group"
  on public.yearly_goal_cheers for select
  to authenticated
  using (public.racha_shares_group(auth.uid(), goal_user_id));

drop policy if exists "yearly_goal_cheers_insert_own" on public.yearly_goal_cheers;
create policy "yearly_goal_cheers_insert_own"
  on public.yearly_goal_cheers for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and goal_user_id <> auth.uid()
    and public.racha_shares_group(auth.uid(), goal_user_id)
  );

drop policy if exists "yearly_goal_cheers_delete_own" on public.yearly_goal_cheers;
create policy "yearly_goal_cheers_delete_own"
  on public.yearly_goal_cheers for delete
  to authenticated
  using (user_id = auth.uid());

revoke all on public.yearly_goal_cheers from anon;
grant select, insert, delete on public.yearly_goal_cheers to authenticated;

-- Aviso al dueño del propósito cuando lo alientan.
alter table public.push_outbox
  drop constraint if exists push_outbox_kind_check;

alter table public.push_outbox
  add constraint push_outbox_kind_check
  check (kind in ('group_activity', 'reaction', 'comment', 'nudge', 'joined', 'cheer'));

create or replace function public.queue_push_cheer()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  begin
    v_name := public.push_first_name(new.user_id);

    insert into public.push_outbox (recipient_user_id, kind, actor_name, title, body)
    values (
      new.goal_user_id,
      'cheer',
      v_name,
      'Racha',
      v_name || ' te alentó con tu propósito ' || new.year || ' 💪'
    );
  exception when others then
    raise warning 'queue_push_cheer: %', sqlerrm;
  end;

  return new;
end;
$$;

revoke all on function public.queue_push_cheer() from public, anon, authenticated;

drop trigger if exists yearly_goal_cheers_queue_push on public.yearly_goal_cheers;

create trigger yearly_goal_cheers_queue_push
  after insert on public.yearly_goal_cheers
  for each row
  execute function public.queue_push_cheer();

commit;
