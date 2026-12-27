-- =====================================================================
-- Racha · Más logros (v3.9)
-- =====================================================================
--
-- Correr en Supabase → SQL Editor ANTES de mergear. Se puede correr
-- más de una vez. Reemplaza el catálogo de logros y la forma de contar
-- (la base es la que verifica antes de dar el regalo).
--
-- Nuevos: deportes (fútbol, natación, yoga/pilates, pádel/tenis,
-- funcional/calistenia, boxeo, baile, escalada), variedad de deportes,
-- madrugador, búho, domingos, semana completa, actividades largas,
-- reacciones y comentarios, fotos y fechas especiales.
--
-- Los logros siguen siendo por grupo (igual que los de antes).
-- =====================================================================

begin;

create or replace function public.achievement_catalog()
 returns table (
   id text,
   metric text,
   goal integer,
   tier text
 )
 language sql
 immutable
 set search_path to ''
as $function$
  values

    ('first-activity', 'activities', 1, 'easy'),
    ('three-days', 'days', 3, 'easy'),
    ('three-streak', 'streak', 3, 'easy'),
    ('ten-activities', 'activities', 10, 'easy'),
    ('five-hours', 'minutes', 300, 'easy'),
    ('seven-streak', 'streak', 7, 'medium'),
    ('twenty-five-activities', 'activities', 25, 'medium'),
    ('ten-active-days', 'days', 10, 'easy'),
    ('ten-hours', 'minutes', 600, 'medium'),
    ('fourteen-streak', 'streak', 14, 'medium'),
    ('fifty-activities', 'activities', 50, 'medium'),
    ('thirty-active-days', 'days', 30, 'medium'),
    ('seventy-five-activities', 'activities', 75, 'medium'),
    ('hundred-activities', 'activities', 100, 'medium'),
    ('two-hundred-activities', 'activities', 200, 'medium'),
    ('three-sixty-five-activities', 'activities', 365, 'hard'),
    ('fifty-active-days', 'days', 50, 'medium'),
    ('hundred-active-days', 'days', 100, 'hard'),
    ('one-eighty-active-days', 'days', 180, 'hard'),
    ('three-sixty-five-active-days', 'days', 365, 'hard'),
    ('twenty-hours', 'minutes', 1200, 'medium'),
    ('fifty-hours', 'minutes', 3000, 'medium'),
    ('hundred-hours', 'minutes', 6000, 'hard'),
    ('two-hundred-hours', 'minutes', 12000, 'hard'),
    ('twenty-one-streak', 'streak', 21, 'medium'),
    ('thirty-streak', 'streak', 30, 'hard'),
    ('sixty-streak', 'streak', 60, 'hard'),
    ('hundred-streak', 'streak', 100, 'hard'),
    ('ten-gym', 'gym', 10, 'medium'),
    ('twenty-five-gym', 'gym', 25, 'medium'),
    ('ten-walks', 'walks', 10, 'medium'),
    ('twenty-five-walks', 'walks', 25, 'medium'),
    ('ten-runs', 'runs', 10, 'medium'),
    ('twenty-five-runs', 'runs', 25, 'medium'),
    ('ten-rides', 'rides', 10, 'medium'),
    ('twenty-five-rides', 'rides', 25, 'medium'),
    -- v3.9: deportes
    ('ten-football', 'football', 10, 'medium'),
    ('twenty-five-football', 'football', 25, 'medium'),
    ('ten-swims', 'swims', 10, 'medium'),
    ('twenty-five-swims', 'swims', 25, 'medium'),
    ('ten-mindful', 'mindful', 10, 'medium'),
    ('twenty-five-mindful', 'mindful', 25, 'medium'),
    ('ten-racket', 'racket', 10, 'medium'),
    ('twenty-five-racket', 'racket', 25, 'medium'),
    ('ten-strength', 'strength', 10, 'medium'),
    ('twenty-five-strength', 'strength', 25, 'medium'),
    ('ten-boxing', 'boxing', 10, 'medium'),
    ('ten-dance', 'dance', 10, 'medium'),
    ('ten-climbing', 'climbing', 10, 'medium'),
    -- variedad
    ('three-sports', 'variety', 3, 'easy'),
    ('five-sports', 'variety', 5, 'medium'),
    ('eight-sports', 'variety', 8, 'hard'),
    -- horarios y días
    ('ten-mornings', 'mornings', 10, 'medium'),
    ('ten-nights', 'nights', 10, 'medium'),
    ('ten-sundays', 'sundays', 10, 'medium'),
    ('full-week', 'fullweeks', 1, 'medium'),
    -- duración
    ('two-hour-session', 'longest', 120, 'medium'),
    ('three-hour-session', 'longest', 180, 'hard'),
    -- con el grupo
    ('twenty-five-reactions-given', 'reactions_given', 25, 'medium'),
    ('ten-comments', 'comments_given', 10, 'easy'),
    ('fifty-reactions-received', 'reactions_received', 50, 'medium'),
    ('ten-photos', 'photos', 10, 'easy'),
    -- fechas especiales
    ('new-year', 'newyear', 1, 'easy'),
    ('christmas', 'christmas', 1, 'easy'),
    ('january-twelve', 'january', 12, 'medium')
$function$;


create or replace function public.achievement_metric_value(
  p_user_id uuid,
  p_group_id uuid,
  p_metric text
)
 returns integer
 language plpgsql
 stable
 security definer
 set search_path to ''
as $function$
declare
  v_value integer;
  v_types text[];
begin
  if p_metric = 'activities' then
    select count(*) into v_value
    from public.activities a
    where a.user_id = p_user_id and a.group_id = p_group_id;

  elsif p_metric = 'days' then
    select count(distinct a.activity_date) into v_value
    from public.activities a
    where a.user_id = p_user_id and a.group_id = p_group_id;

  elsif p_metric = 'minutes' then
    select coalesce(sum(a.duration), 0) into v_value
    from public.activities a
    where a.user_id = p_user_id and a.group_id = p_group_id;

  elsif p_metric = 'streak' then
    -- Días seguidos más largos (islas de fechas consecutivas).
    select coalesce(max(island.days), 0) into v_value
    from (
      select count(*) as days
      from (
        select
          d.activity_date,
          d.activity_date
            - (row_number() over (order by d.activity_date))::integer
            as island_key
        from (
          select distinct a.activity_date
          from public.activities a
          where a.user_id = p_user_id and a.group_id = p_group_id
        ) d
      ) numbered
      group by numbered.island_key
    ) island;

  elsif p_metric in (
    'gym', 'walks', 'runs', 'rides',
    'football', 'swims', 'mindful', 'racket',
    'strength', 'boxing', 'dance', 'climbing'
  ) then
    v_types := case p_metric
      when 'gym' then array['Gym']
      when 'walks' then array['Caminata']
      when 'runs' then array['Correr']
      when 'rides' then array['Bicicleta']
      when 'football' then array['Fútbol']
      when 'swims' then array['Natación']
      when 'mindful' then array['Yoga', 'Pilates']
      when 'racket' then array['Pádel', 'Tenis']
      when 'strength' then array['Funcional', 'Calistenia']
      when 'boxing' then array['Boxeo']
      when 'dance' then array['Baile']
      else array['Escalada']
    end;

    select count(*) into v_value
    from public.activities a
    where a.user_id = p_user_id
      and a.group_id = p_group_id
      and a.type::text = any (v_types);

  elsif p_metric = 'variety' then
    -- Deportes distintos (los propios cuentan por su nombre).
    select count(distinct case
      when a.type::text = 'Otra'
        then nullif(lower(trim(to_jsonb(a) ->> 'custom_name')), '')
      else a.type::text
    end) into v_value
    from public.activities a
    where a.user_id = p_user_id and a.group_id = p_group_id;

  elsif p_metric in ('mornings', 'nights') then
    -- Cargadas el mismo día, antes de las 8 o desde las 21.
    select count(*) into v_value
    from public.activities a
    where a.user_id = p_user_id
      and a.group_id = p_group_id
      and (a.created_at at time zone 'America/Argentina/Buenos_Aires')::date = a.activity_date
      and (
        (p_metric = 'mornings'
          and extract(hour from a.created_at at time zone 'America/Argentina/Buenos_Aires') < 8)
        or (p_metric = 'nights'
          and extract(hour from a.created_at at time zone 'America/Argentina/Buenos_Aires') >= 21)
      );

  elsif p_metric = 'sundays' then
    select count(distinct a.activity_date) into v_value
    from public.activities a
    where a.user_id = p_user_id
      and a.group_id = p_group_id
      and extract(isodow from a.activity_date) = 7;

  elsif p_metric = 'fullweeks' then
    -- Semanas (lunes a domingo) con los 7 días.
    select count(*) into v_value
    from (
      select date_trunc('week', a.activity_date) as week_start
      from public.activities a
      where a.user_id = p_user_id and a.group_id = p_group_id
      group by date_trunc('week', a.activity_date)
      having count(distinct a.activity_date) = 7
    ) weeks;

  elsif p_metric = 'longest' then
    select coalesce(max(a.duration), 0) into v_value
    from public.activities a
    where a.user_id = p_user_id and a.group_id = p_group_id;

  elsif p_metric = 'photos' then
    select count(*) into v_value
    from public.activities a
    where a.user_id = p_user_id
      and a.group_id = p_group_id
      and a.photo_url is not null;

  elsif p_metric = 'reactions_given' then
    -- A actividades de otros, en este grupo.
    begin
      select count(*) into v_value
      from public.activity_reactions r
      join public.activities a on a.id = r.activity_id
      where r.user_id = p_user_id
        and a.group_id = p_group_id
        and a.user_id <> p_user_id;
    exception when others then
      v_value := 0;
    end;

  elsif p_metric = 'reactions_received' then
    begin
      select count(*) into v_value
      from public.activity_reactions r
      join public.activities a on a.id = r.activity_id
      where a.user_id = p_user_id
        and a.group_id = p_group_id
        and r.user_id <> p_user_id;
    exception when others then
      v_value := 0;
    end;

  elsif p_metric = 'comments_given' then
    begin
      select count(*) into v_value
      from public.activity_comments c
      join public.activities a on a.id = c.activity_id
      where c.user_id = p_user_id
        and a.group_id = p_group_id
        and a.user_id <> p_user_id;
    exception when others then
      v_value := 0;
    end;

  elsif p_metric in ('newyear', 'christmas') then
    select count(distinct a.activity_date) into v_value
    from public.activities a
    where a.user_id = p_user_id
      and a.group_id = p_group_id
      and extract(month from a.activity_date) = case p_metric when 'newyear' then 1 else 12 end
      and extract(day from a.activity_date) = case p_metric when 'newyear' then 1 else 25 end;

  elsif p_metric = 'january' then
    -- El mejor enero: días activos en un mismo enero.
    select coalesce(max(per_year.days), 0) into v_value
    from (
      select count(distinct a.activity_date) as days
      from public.activities a
      where a.user_id = p_user_id
        and a.group_id = p_group_id
        and extract(month from a.activity_date) = 1
      group by extract(year from a.activity_date)
    ) per_year;

  else
    v_value := 0;
  end if;

  return coalesce(v_value, 0);
end;
$function$;

revoke all on function public.achievement_metric_value(uuid, uuid, text)
  from public, anon, authenticated;

commit;
