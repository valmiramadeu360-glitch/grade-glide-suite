-- Aggregate engagement on the database instead of transferring every like/comment row.
-- SECURITY INVOKER preserves the caller's existing row-level security visibility.
create or replace function public.get_post_engagement_counts(_post_ids uuid[])
returns table (
  post_id uuid,
  likes_count bigint,
  comments_count bigint
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if coalesce(cardinality(_post_ids), 0) > 100 then
    raise exception 'A maximum of 100 post IDs can be aggregated at once';
  end if;

  return query
  select requested.id,
    (select count(*) from public.post_likes pl where pl.post_id = requested.id),
    (select count(*) from public.post_comments pc where pc.post_id = requested.id)
  from unnest(coalesce(_post_ids, array[]::uuid[])) as requested(id);
end;
$$;

revoke all on function public.get_post_engagement_counts(uuid[]) from public;
revoke all on function public.get_post_engagement_counts(uuid[]) from anon;
grant execute on function public.get_post_engagement_counts(uuid[]) to authenticated;

create index if not exists idx_post_likes_post_id_feed
  on public.post_likes (post_id);
create index if not exists idx_post_comments_post_id_feed
  on public.post_comments (post_id);
