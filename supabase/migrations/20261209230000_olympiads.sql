-- Задачи национальных олимпиад с QOJ: источник (олимпиада, год, этап) и шесть площадок.
alter table public.problems add column source text;

insert into public.platforms (id, name, url, description, lang, sort) values
  ('usaco', 'USACO', 'https://usaco.org', 'Олимпиада США: Bronze, Silver, Gold, Platinum. Задачи сдаются на QOJ.', 'EN', 10),
  ('joi', 'JOI', 'https://www.ioi-jp.org', 'Японская олимпиада: финал и весенний сбор. Задачи сдаются на QOJ.', 'EN / JA', 11),
  ('poi', 'POI', 'https://oi.edu.pl', 'Польская олимпиада, II и III этапы. Задачи сдаются на QOJ.', 'EN / PL', 12),
  ('noi', 'NOI (Китай)', 'https://www.noi.cn', 'Китайские NOI и NOIP. Условия чаще на китайском. Задачи сдаются на QOJ.', 'ZH', 13),
  ('roi', 'Всеросс', 'https://olympiads.ru/zaoch/', 'Всероссийская олимпиада: региональный и заключительный этапы. Задачи сдаются на QOJ.', 'RU', 14),
  ('izho', 'IZhO', 'https://izho.kz', 'Международная Жаутыковская олимпиада в Алматы. Задачи сдаются на QOJ.', 'EN / RU', 15)
on conflict (id) do nothing;
