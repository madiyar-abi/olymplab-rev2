-- Отложенные задачи (id из problems) тоже хранятся в аккаунте.
alter table public.user_progress
  add column bookmarks text[] not null default '{}' check (cardinality(bookmarks) <= 500);
