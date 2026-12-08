-- Прочитанные лекции тоже переносятся между устройствами.
alter table public.user_progress
  add column lectures_read text[] not null default '{}' check (cardinality(lectures_read) <= 100);
