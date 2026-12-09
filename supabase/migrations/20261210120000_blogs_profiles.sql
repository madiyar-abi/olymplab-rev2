-- Блоги и профили: посты пользователей, лайки, комментарии под постами и поля профиля.

-- ── Профиль: о себе, город или школа, ники на площадках. Ник и аватар по-прежнему из GitHub.
alter table public.profiles
  add column bio text not null default '' check (char_length(bio) <= 300),
  add column location text not null default '' check (char_length(location) <= 60),
  add column cf_handle text not null default '' check (cf_handle ~ '^[A-Za-z0-9_.-]{0,24}$'),
  add column atcoder_handle text not null default '' check (atcoder_handle ~ '^[A-Za-z0-9_.-]{0,24}$');

revoke update on public.profiles from anon, authenticated;
grant update (bio, location, cf_handle, atcoder_handle) on public.profiles to authenticated;
create policy "own update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- ── Посты.
create table public.posts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  body text not null check (char_length(btrim(body)) between 1 and 20000),
  created_at timestamptz not null default now(),
  edited_at timestamptz
);
create index posts_recent_idx on public.posts (created_at desc);
create index posts_user_idx on public.posts (user_id, created_at desc);

alter table public.posts enable row level security;
create policy "public read" on public.posts for select to anon, authenticated using (true);
create policy "own insert" on public.posts for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own delete" on public.posts for delete to authenticated using (user_id = (select auth.uid()));
create policy "admin delete" on public.posts for delete to authenticated using ((select public.is_admin()));

revoke update on public.posts from anon, authenticated;
grant update (title, body) on public.posts to authenticated;
create policy "own update" on public.posts for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create function public.posts_mark_edited() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.title is distinct from old.title or new.body is distinct from old.body then
    new.edited_at := now();
  end if;
  return new;
end;
$$;
create trigger posts_mark_edited before update on public.posts
  for each row execute function public.posts_mark_edited();

-- Защита от спама: не больше 5 постов за сутки от одного пользователя.
create function public.posts_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (
    select count(*) from public.posts
    where user_id = new.user_id and created_at > now() - interval '1 day'
  ) >= 5 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger posts_rate_limit before insert on public.posts
  for each row execute function public.posts_rate_limit();

-- ── Лайки: один от пользователя на пост.
create table public.post_likes (
  post_id bigint not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
alter table public.post_likes enable row level security;
create policy "public read" on public.post_likes for select to anon, authenticated using (true);
create policy "own insert" on public.post_likes for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own delete" on public.post_likes for delete to authenticated using (user_id = (select auth.uid()));

-- ── Комментарии: под задачей или под постом (ровно одно из двух).
alter table public.comments alter column problem_id drop not null;
alter table public.comments add column post_id bigint references public.posts (id) on delete cascade;
alter table public.comments add constraint comments_one_target check (num_nonnulls(problem_id, post_id) = 1);
create index comments_post_idx on public.comments (post_id, created_at);

-- Ответ — только на комментарий верхнего уровня того же поста или той же задачи.
create or replace function public.comments_check_parent() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.parent_id is not null and not exists (
    select 1 from public.comments c
    where c.id = new.parent_id and c.parent_id is null
      and c.problem_id is not distinct from new.problem_id
      and c.post_id is not distinct from new.post_id
  ) then
    raise exception 'bad_parent' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- Счётчики каталога — только по задачам.
create or replace view public.comment_counts with (security_invoker = true) as
  select problem_id, count(*)::int as n from public.comments where problem_id is not null group by problem_id;
