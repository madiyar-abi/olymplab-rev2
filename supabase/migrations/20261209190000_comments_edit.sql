-- Правка своих комментариев: менять можно только текст, время правки ставит база.
alter table public.comments add column edited_at timestamptz;

revoke update on public.comments from anon, authenticated;
grant update (body) on public.comments to authenticated;

create policy "own update" on public.comments for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create function public.comments_mark_edited() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.body is distinct from old.body then
    new.edited_at := now();
  end if;
  return new;
end;
$$;

create trigger comments_mark_edited
  before update on public.comments
  for each row execute function public.comments_mark_edited();
