-- Ник в профиле — только из данных GitHub (raw_app_meta_data пользователь не меняет).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    case when new.raw_app_meta_data ->> 'provider' = 'github' and new.raw_user_meta_data ->> 'user_name' is not null
      then new.raw_user_meta_data ->> 'user_name'
      else 'user-' || left(new.id::text, 8)
    end,
    case when new.raw_app_meta_data ->> 'provider' = 'github' then new.raw_user_meta_data ->> 'avatar_url' end
  );
  return new;
end;
$$;

-- Ответы: один уровень, только на комментарий той же задачи.
alter table public.comments add column parent_id bigint references public.comments (id) on delete cascade;
create index comments_parent_idx on public.comments (parent_id);

create function public.comments_check_parent() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.parent_id is not null and not exists (
    select 1 from public.comments c
    where c.id = new.parent_id and c.parent_id is null and c.problem_id = new.problem_id
  ) then
    raise exception 'bad_parent' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger comments_check_parent
  before insert on public.comments
  for each row execute function public.comments_check_parent();

-- Модерация: админы по нику GitHub могут удалять любые комментарии.
create table public.admins (username text primary key);
alter table public.admins enable row level security; -- без политик: читать могут только функции ниже
insert into public.admins (username) values ('madiyar-abi');

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p join public.admins a on a.username = p.username
    where p.id = auth.uid()
  );
$$;

create policy "admin delete" on public.comments for delete to authenticated
  using ((select public.is_admin()));
