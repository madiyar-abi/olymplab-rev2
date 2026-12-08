-- Вместо выдуманных точных дат храним, когда олимпиада обычно проходит.
-- Источники (проверено 2026-12-08): IZhO 2025 и 2026 — январь; EJOI 2026 — 24–30 июля;
-- IOI 2024 — сентябрь, IOI 2025 — июль–август; ВСОШ по информатике, финал — апрель.

delete from public.olympiads where id in ('cf-round', 'apio');

alter table public.olympiads add column typical_month int check (typical_month between 1 and 12);
alter table public.olympiads add column period_note text not null default '';

update public.olympiads set typical_month = 1, period_note = 'обычно в январе',
  note = 'Международная Жаутыковская олимпиада, Казахстан' where id = 'izho';
update public.olympiads set typical_month = 4, period_note = 'обычно в апреле',
  url = 'https://olympiads.ru', note = 'Всероссийская олимпиада школьников по информатике' where id = 'roi';
update public.olympiads set typical_month = 7, period_note = 'обычно летом',
  note = 'Европейская юниорская олимпиада, участники до 16 лет' where id = 'ejoi';
update public.olympiads set typical_month = 8, period_note = 'обычно с июля по сентябрь',
  note = 'Международная олимпиада по информатике' where id = 'ioi';

alter table public.olympiads alter column typical_month set not null;
alter table public.olympiads drop column start_date;
