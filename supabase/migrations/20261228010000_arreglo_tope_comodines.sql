-- =====================================================================
-- Racha · Arreglo: tope de comodines y premio por invitar
-- =====================================================================
--
-- Correr en Supabase → SQL Editor. Se puede correr más de una vez.
--
-- Problema: la billetera de comodines (user_wildcards) tenía un tope
-- viejo de 3, pero la app y los regalos (logros, premio por invitar)
-- usan un máximo de 6. Cuando alguien invitado cargaba su PRIMERA
-- actividad y quien lo invitó ya tenía 3 comodines, el premio
-- intentaba llevarlo a 4, la base lo rechazaba… y con eso rechazaba
-- también la actividad del invitado ("No pudimos guardar la
-- actividad").
--
-- Arreglo:
--  1. El tope pasa a 6 (0 a 6).
--  2. El premio por invitar nunca más frena la carga: si algo falla al
--     dar el comodín, la actividad se guarda igual.
-- =====================================================================

begin;

-- 1. Tope de 0 a 6 ----------------------------------------------------

alter table public.user_wildcards
  drop constraint if exists user_wildcards_balance_check;

alter table public.user_wildcards
  add constraint user_wildcards_balance_check
  check (balance between 0 and 6);

-- 2. Premio por invitar a prueba de errores ---------------------------

create or replace function public.reward_referral_on_first_activity()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_inviter_id uuid;
  v_group_id uuid;
begin
  begin
    -- Marca como entregado (una sola vez) y trae quién invitó.
    update public.referrals
    set rewarded_at = now()
    where invitee_id = new.user_id
      and rewarded_at is null
    returning inviter_id, group_id
    into v_inviter_id, v_group_id;

    if v_inviter_id is null then
      return new;
    end if;

    -- Asegura la billetera y aplica la recarga mensual pendiente.
    perform public.refresh_user_wildcards(v_inviter_id);

    -- +1 comodín, hasta 6.
    update public.user_wildcards
    set
      balance = greatest(balance, least(balance + 1, 6)),
      updated_at = now()
    where user_id = v_inviter_id;

    insert into public.social_notifications (
      recipient_user_id,
      actor_user_id,
      group_id,
      type,
      activity_id,
      emoji,
      notification_date
    )
    values (
      v_inviter_id,
      new.user_id,
      v_group_id,
      'referral',
      new.id,
      '🃏',
      new.activity_date
    );
  exception when others then
    -- Nunca frenar la actividad por el premio.
    raise warning 'reward_referral_on_first_activity: %', sqlerrm;
  end;

  return new;
end;
$function$;

commit;
