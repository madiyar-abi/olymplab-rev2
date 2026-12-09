-- Удаление своего аккаунта: строка в auth.users, дальше каскадом профиль, посты, комментарии
-- (и ответы на них), лайки и облачный прогресс.
create function public.delete_my_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
