-- AVIA ProfessorZão 7.0 — aceite contratual versionado
-- Aplicar no projeto Supabase Lima Redator antes de ativar o fluxo em produção.
create table if not exists public.avia_legal_acceptances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  terms_version text not null,
  privacy_version text not null,
  accepted_at timestamptz not null default now(),\n  terms_accepted boolean not null default false,\n  privacy_acknowledged boolean not null default false,
  acceptance_method text not null default 'web_clickwrap',
  adult_or_guardian_declaration boolean not null default false,
  constraint avia_legal_acceptances_versions_nonempty check (
    length(trim(terms_version)) > 0 and length(trim(privacy_version)) > 0
  ),
  constraint avia_legal_acceptances_explicit_flags check (terms_accepted = true and privacy_acknowledged = true),\n  constraint avia_legal_acceptances_guardian_true check (
    adult_or_guardian_declaration = true
  ),
  constraint avia_legal_acceptances_unique_version unique (user_id, terms_version, privacy_version)
);
alter table public.avia_legal_acceptances enable row level security;
revoke all on public.avia_legal_acceptances from anon, authenticated;
grant select, insert on public.avia_legal_acceptances to authenticated;
drop policy if exists "read own AVIA legal acceptance" on public.avia_legal_acceptances;
create policy "read own AVIA legal acceptance"
  on public.avia_legal_acceptances for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "insert own AVIA legal acceptance" on public.avia_legal_acceptances;
create policy "insert own AVIA legal acceptance"
  on public.avia_legal_acceptances for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and adult_or_guardian_declaration = true
    and acceptance_method = 'web_clickwrap'
  );
-- Sem UPDATE/DELETE concedidos: o registro é append-only para a conta.
