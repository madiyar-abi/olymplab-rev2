-- Режим тренера: группа, участники по ссылке-приглашению, задания (темы и задачи).
-- Вступая, ученик соглашается, что тренер видит его ники и прогресс (user_progress).

create table public.groups (
  id bigint generated always as identity primary key,
  owner_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  invite_code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now()
);
create index groups_owner_idx on public.groups (owner_id);

create table public.group_members (
  group_id bigint not null references public.groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index group_members_user_idx on public.group_members (user_id);

create table public.group_tasks (
  id bigint generated always as identity primary key,
  group_id bigint not null references public.groups (id) on delete cascade,
  kind text not null check (kind in ('path', 'problem')),
  ref text not null check (char_length(ref) between 1 and 100), -- slug темы или id задачи
  created_at timestamptz not null default now(),
  unique (group_id, kind, ref)
);

-- Вспомогательные проверки без рекурсии RLS.
create function public.owns_group(g bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.groups where id = g and owner_id = auth.uid());
$$;
create function public.in_group(g bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.group_members where group_id = g and user_id = auth.uid());
$$;

alter table public.groups enable row level security;
create policy "owner or member read" on public.groups for select to authenticated
  using (owner_id = (select auth.uid()) or public.in_group(id));
create policy "own insert" on public.groups for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "owner update" on public.groups for update to authenticated using (owner_id = (select auth.uid()));
create policy "owner delete" on public.groups for delete to authenticated using (owner_id = (select auth.uid()));
revoke update on public.groups from authenticated;
grant update (name, invite_code) on public.groups to authenticated;

alter table public.group_members enable row level security;
create policy "owner or self read" on public.group_members for select to authenticated
  using (user_id = (select auth.uid()) or public.owns_group(group_id));
-- Вступить можно только через join_group (по коду); выйти — самому, исключить — тренеру.
create policy "self or owner delete" on public.group_members for delete to authenticated
  using (user_id = (select auth.uid()) or public.owns_group(group_id));

alter table public.group_tasks enable row level security;
create policy "owner or member read" on public.group_tasks for select to authenticated
  using (public.owns_group(group_id) or public.in_group(group_id));
create policy "owner insert" on public.group_tasks for insert to authenticated with check (public.owns_group(group_id));
create policy "owner delete" on public.group_tasks for delete to authenticated using (public.owns_group(group_id));

-- Тренер видит прогресс участников своих групп.
create policy "coach read" on public.user_progress for select to authenticated
  using (exists (
    select 1 from public.group_members m join public.groups g on g.id = m.group_id
    where m.user_id = user_progress.user_id and g.owner_id = (select auth.uid())
  ));

-- Не больше 20 групп у тренера и 200 участников в группе.
create function public.groups_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.groups where owner_id = new.owner_id) >= 20 then
    raise exception 'too_many_groups' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger groups_limit before insert on public.groups for each row execute function public.groups_limit();

-- Группа по коду приглашения: название и тренер, чтобы показать перед вступлением.
create function public.group_by_code(code text)
returns table (id bigint, name text, owner text, joined boolean)
language sql stable security definer set search_path = '' as $$
  select g.id, g.name, p.username, exists (select 1 from public.group_members m where m.group_id = g.id and m.user_id = auth.uid())
  from public.groups g join public.profiles p on p.id = g.owner_id
  where g.invite_code = code;
$$;

create function public.join_group(code text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  g public.groups;
begin
  if auth.uid() is null then raise exception 'forbidden' using errcode = '42501'; end if;
  select * into g from public.groups where invite_code = code;
  if g.id is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  if g.owner_id = auth.uid() then return g.id; end if;
  if (select count(*) from public.group_members where group_id = g.id) >= 200 then
    raise exception 'group_full' using errcode = 'P0001';
  end if;
  insert into public.group_members (group_id, user_id) values (g.id, auth.uid()) on conflict do nothing;
  return g.id;
end;
$$;

revoke execute on function public.group_by_code(text), public.join_group(text) from public, anon;
grant execute on function public.group_by_code(text), public.join_group(text) to authenticated;
