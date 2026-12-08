-- Каталог OlympLab: платформы, задачи, маршруты по темам, олимпиады.
-- Всё публично читается; пишет только service role (через скрипты/админку).

create table public.platforms (
  id          text primary key,
  name        text not null,
  url         text not null,
  description text not null default '',
  lang        text not null default '',
  sort        int  not null default 0
);

create table public.problems (
  id          text primary key,
  title       text not null,
  platform_id text not null references public.platforms (id),
  url         text not null unique,
  difficulty  text not null check (difficulty in ('easy', 'medium', 'hard')),
  tags        text[] not null default '{}',
  created_at  timestamptz not null default now()
);
create index problems_platform_idx on public.problems (platform_id);

create table public.paths (
  slug        text primary key,
  title       text not null,
  level       text not null check (level in ('Новичок', 'Средний', 'Продвинутый')),
  description text not null default '',
  sort        int  not null default 0
);

create table public.path_problems (
  path_slug  text not null references public.paths (slug) on delete cascade,
  problem_id text not null references public.problems (id) on delete cascade,
  position   int  not null,
  primary key (path_slug, problem_id),
  unique (path_slug, position)
);

create table public.olympiads (
  id         text primary key,
  name       text not null,
  level      text not null check (level in ('Международная', 'Национальная', 'Региональная', 'Онлайн')),
  start_date date not null,
  url        text not null,
  note       text not null default ''
);

alter table public.platforms     enable row level security;
alter table public.problems      enable row level security;
alter table public.paths         enable row level security;
alter table public.path_problems enable row level security;
alter table public.olympiads     enable row level security;

create policy "public read" on public.platforms     for select to anon, authenticated using (true);
create policy "public read" on public.problems      for select to anon, authenticated using (true);
create policy "public read" on public.paths         for select to anon, authenticated using (true);
create policy "public read" on public.path_problems for select to anon, authenticated using (true);
create policy "public read" on public.olympiads     for select to anon, authenticated using (true);
