-- История тренировок (последние 10) тоже хранится в аккаунте.
alter table public.user_progress
  add column practice_history jsonb not null default '[]'
    check (jsonb_typeof(practice_history) = 'array' and jsonb_array_length(practice_history) <= 10);
