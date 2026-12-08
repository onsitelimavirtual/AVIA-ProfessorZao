-- AVIA ProfessorZão 6.3 — Lima Redator
-- Seguro para reaplicação: não apaga dados existentes.
create table if not exists public.avia_learning_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  progress jsonb not null default '{"schemaVersion":3,"adaptiveRecords":{},"appProgress":{}}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.avia_learning_progress enable row level security;
alter table public.avia_learning_progress alter column progress set default '{"schemaVersion":3,"adaptiveRecords":{},"appProgress":{}}'::jsonb;
revoke all on public.avia_learning_progress from anon;
grant select, insert, update on public.avia_learning_progress to authenticated;
drop policy if exists "read own AVIA progress" on public.avia_learning_progress;
create policy "read own AVIA progress" on public.avia_learning_progress for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "insert own AVIA progress" on public.avia_learning_progress;
create policy "insert own AVIA progress" on public.avia_learning_progress for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "update own AVIA progress" on public.avia_learning_progress;
create policy "update own AVIA progress" on public.avia_learning_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
