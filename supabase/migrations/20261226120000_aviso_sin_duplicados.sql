-- =====================================================================
-- Racha · Un solo aviso al cargar en varios grupos
-- =====================================================================
--
-- Correr en Supabase → SQL Editor (se puede correr más de una vez).
-- Requiere haber corrido antes 20261219120000_avisos_del_grupo.sql.
--
-- Desde la v3.7 se puede cargar la misma actividad en varios grupos.
-- Sin esto, alguien que está en dos de esos grupos recibiría el aviso
-- "Lucas sumó…" dos veces (o "Lucas sumó 2 actividades").
-- =====================================================================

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
      and gm.user_id <> new.user_id
      -- Si cargó la misma actividad en varios grupos, quien está en más
      -- de uno recibe un solo aviso.
      and not exists (
        select 1
        from public.push_outbox o
        where o.recipient_user_id = gm.user_id
          and o.kind = 'group_activity'
          and o.actor_name = v_name
          and o.processed_at is null
          and o.created_at > now() - interval '2 minutes'
      );
  exception when others then
    raise warning 'queue_push_group_activity: %', sqlerrm;
  end;

  return new;
end;
$$;

