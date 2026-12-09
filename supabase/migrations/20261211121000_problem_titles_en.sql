-- Английские названия задач, у которых название переведено на русский (китайские и японские олимпиады):
-- «Flappy Bird (飞扬的小鸟)». Пустая строка — показываем title. Заполняет scripts/import-catalog.mts из content/titles-en.json.
alter table public.problems add column title_en text not null default '';
