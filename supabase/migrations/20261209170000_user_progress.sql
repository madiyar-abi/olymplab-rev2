-- Прогресс в аккаунте: ники и ручные отметки, чтобы они были на всех устройствах.
create table public.user_progress (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  cf text not null default '' check (char_length(cf) <= 24),
  at text not null default '' check (char_length(at) <= 24),
  manual text[] not null default '{}' check (cardinality(manual) <= 5000),
  updated_at timestamptz not null default now()
);

alter table public.user_progress enable row level security;

create policy "own read" on public.user_progress for select to authenticated
  using (user_id = (select auth.uid()));
create policy "own insert" on public.user_progress for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "own update" on public.user_progress for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
