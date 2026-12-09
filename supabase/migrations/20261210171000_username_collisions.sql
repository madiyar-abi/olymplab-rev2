-- Ник user-<id> длиннее (12 знаков), а при совпадении — полный id: иначе вход упал бы на уникальности.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  github boolean := new.raw_app_meta_data ->> 'provider' = 'github' and new.raw_user_meta_data ->> 'user_name' is not null;
  login text := new.raw_user_meta_data ->> 'user_name';
  hex text := replace(new.id::text, '-', '');
  name text := 'user-' || left(hex, 12);
begin
  if github then
    name := login;
    if exists (select 1 from public.profiles where lower(username) = lower(login)) then
      name := left(login, 26) || '-' || left(hex, 6);
    end if;
  end if;
  if exists (select 1 from public.profiles where lower(username) = lower(name)) then
    name := 'user-' || hex;
  end if;
  insert into public.profiles (id, username, avatar_url, github_login)
  values (new.id, name, new.raw_user_meta_data ->> 'avatar_url', case when github then login end);
  return new;
end;
$$;
