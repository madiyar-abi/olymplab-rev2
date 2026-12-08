-- Обсуждения: профили (из GitHub при входе) и комментарии под задачами.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.comments (
  id bigint generated always as identity primary key,
  problem_id text not null references public.problems (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index comments_problem_idx on public.comments (problem_id, created_at);
create index comments_recent_idx on public.comments (created_at desc);

alter table public.profiles enable row level security;
alter table public.comments enable row level security;

create policy "public read" on public.profiles for select to anon, authenticated using (true);
create policy "public read" on public.comments for select to anon, authenticated using (true);
create policy "own insert" on public.comments for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "own delete" on public.comments for delete to authenticated
  using (user_id = (select auth.uid()));

-- Профиль создаётся при первом входе; ник и аватар берутся из GitHub.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'user_name', new.raw_user_meta_data ->> 'name', 'user-' || left(new.id::text, 8)),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
