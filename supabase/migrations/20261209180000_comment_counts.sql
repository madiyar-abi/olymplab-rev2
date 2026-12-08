-- Число комментариев по задачам — для счётчиков в каталоге.
create view public.comment_counts with (security_invoker = true) as
  select problem_id, count(*)::int as n from public.comments group by problem_id;

grant select on public.comment_counts to anon, authenticated;
