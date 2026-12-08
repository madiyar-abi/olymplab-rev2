-- Рейтинг задачи (Codeforces rating или оценка сложности AtCoder Problems) и индексы для фильтров.
alter table public.problems add column rating int;

create index problems_difficulty_idx on public.problems (difficulty);
create index problems_rating_idx on public.problems (rating);
create index problems_tags_idx on public.problems using gin (tags);

-- «Подборка на сегодня»: n задач, одинаковых для всех в течение суток (UTC).
create function public.daily_problems(n int default 6)
returns setof public.problems
language sql stable
set search_path = ''
as $$
  select * from public.problems
  order by md5(id || current_date::text)
  limit n;
$$;
