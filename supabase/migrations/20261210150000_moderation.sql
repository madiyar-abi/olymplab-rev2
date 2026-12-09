-- Модерация: жалобы на комментарии и посты, блокировка авторов админом.

-- ── Блокировка: заблокированный не пишет, не правит, не лайкает и не жалуется. Удалить своё и аккаунт может.
alter table public.profiles add column banned_at timestamptz;

create function public.forbid_banned() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.profiles where id = auth.uid() and banned_at is not null) then
    raise exception 'banned' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger comments_forbid_banned before insert or update on public.comments for each row execute function public.forbid_banned();
create trigger posts_forbid_banned before insert or update on public.posts for each row execute function public.forbid_banned();
create trigger post_likes_forbid_banned before insert on public.post_likes for each row execute function public.forbid_banned();
create trigger profiles_forbid_banned before update on public.profiles for each row execute function public.forbid_banned();

create function public.set_ban(target uuid, banned boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() or target = auth.uid() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.profiles set banned_at = case when banned then now() end where id = target;
end;
$$;
revoke execute on function public.set_ban(uuid, boolean) from public, anon;
grant execute on function public.set_ban(uuid, boolean) to authenticated;

-- ── Жалобы: одна от человека на комментарий или пост. Видят и разбирают только админы;
-- разобранная жалоба удаляется (вместе с удалённым комментарием или постом — каскадом).
create table public.reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  comment_id bigint references public.comments (id) on delete cascade,
  post_id bigint references public.posts (id) on delete cascade,
  reason text not null check (reason in ('spam', 'abuse', 'offtopic', 'other')),
  note text not null default '' check (char_length(note) <= 300),
  created_at timestamptz not null default now(),
  constraint reports_one_target check (num_nonnulls(comment_id, post_id) = 1)
);
create unique index reports_once on public.reports (reporter_id, coalesce(comment_id, 0), coalesce(post_id, 0));
alter table public.reports enable row level security;
create policy "own insert" on public.reports for insert to authenticated with check (reporter_id = (select auth.uid()));
create policy "admin read" on public.reports for select to authenticated using ((select public.is_admin()));
create policy "admin delete" on public.reports for delete to authenticated using ((select public.is_admin()));
create trigger reports_forbid_banned before insert on public.reports for each row execute function public.forbid_banned();
