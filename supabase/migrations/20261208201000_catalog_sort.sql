-- Рейтинги CF и AtCoder в разных шкалах, поэтому общий список сортируем по уровню,
-- а внутри уровня — в стабильном «перемешанном» порядке, чтобы площадки чередовались.
alter table public.problems
  add column level smallint generated always as (
    case difficulty when 'easy' then 1 when 'medium' then 2 else 3 end
  ) stored,
  add column mix text generated always as (md5(id)) stored;

create index problems_level_mix_idx on public.problems (level, mix);
