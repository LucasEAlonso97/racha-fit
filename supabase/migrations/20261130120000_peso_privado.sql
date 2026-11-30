-- =====================================================================
-- Racha · Peso (privado)
-- =====================================================================
--
-- Correr en Supabase → SQL Editor ANTES de mergear. Se puede correr
-- más de una vez.
--
-- Cada uno puede anotar su peso. Es 100% privado: la política de
-- seguridad (RLS) deja que cada usuario vea, cargue, cambie y borre
-- SOLO sus propios registros. Nadie más del grupo puede leerlos, ni
-- siquiera a través de la app.
--
-- Un registro por día por persona (si cargás dos veces el mismo día,
-- se reemplaza).
-- =====================================================================

begin;

create table if not exists public.body_weights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  date date not null,
  weight_kg numeric(5, 1) not null
    check (weight_kg between 20 and 400),
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

create index if not exists body_weights_user_date_idx
  on public.body_weights (user_id, date desc);

alter table public.body_weights enable row level security;

drop policy if exists "body_weights_select_own" on public.body_weights;
create policy "body_weights_select_own"
  on public.body_weights for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "body_weights_insert_own" on public.body_weights;
create policy "body_weights_insert_own"
  on public.body_weights for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "body_weights_update_own" on public.body_weights;
create policy "body_weights_update_own"
  on public.body_weights for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "body_weights_delete_own" on public.body_weights;
create policy "body_weights_delete_own"
  on public.body_weights for delete
  to authenticated
  using (user_id = auth.uid());

revoke all on public.body_weights from anon;
grant select, insert, update, delete
  on public.body_weights to authenticated;

commit;
