-- Подготовка ко входу через Google: ник можно сменить, ссылка на GitHub хранится отдельно,
-- админы определяются по id (а не по нику, который теперь меняется).

-- ── Админы по id.
alter table public.admins add column user_id uuid references auth.users (id) on delete cascade;
update public.admins a set user_id = p.id from public.profiles p where p.username = a.username;
delete from public.admins where user_id is null;
alter table public.admins drop constraint admins_pkey;
alter table public.admins alter column user_id set not null;
alter table public.admins add primary key (user_id);
alter table public.admins alter column username drop not null;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ── Ник: уникален без учёта регистра; ссылка на GitHub — отдельное поле.
create unique index profiles_username_key on public.profiles (lower(username));
alter table public.profiles add column github_login text;
update public.profiles p set github_login = p.username
  from auth.users u where u.id = p.id and u.raw_app_meta_data ->> 'provider' = 'github';

-- Новый пользователь: ник из GitHub (если занят — с хвостом из id), у остальных (Google) — user-<id>.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  github boolean := new.raw_app_meta_data ->> 'provider' = 'github' and new.raw_user_meta_data ->> 'user_name' is not null;
  login text := new.raw_user_meta_data ->> 'user_name';
  name text := 'user-' || left(new.id::text, 8);
begin
  if github then
    name := login;
    if exists (select 1 from public.profiles where lower(username) = lower(login)) then
      name := left(login, 30) || '-' || left(new.id::text, 4);
    end if;
  end if;
  insert into public.profiles (id, username, avatar_url, github_login)
  values (new.id, name, new.raw_user_meta_data ->> 'avatar_url', case when github then login end);
  return new;
end;
$$;

-- Смена ника: латиница, цифры, «-» и «_», от 3 до 24 знаков.
grant update (username) on public.profiles to authenticated;
create function public.profiles_check_username() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.username is distinct from old.username and new.username !~ '^[A-Za-z0-9_-]{3,24}$' then
    raise exception 'bad_username' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger profiles_check_username before update on public.profiles for each row execute function public.profiles_check_username();
