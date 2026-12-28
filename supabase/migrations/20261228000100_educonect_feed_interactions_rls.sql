-- Restore the complete interaction lifecycle while preserving tenant isolation.
-- Parent-post visibility is still enforced by the posts table RLS policies.

alter table public.post_likes enable row level security;
alter table public.post_comments enable row level security;

drop policy if exists educonect_post_likes_select_visible on public.post_likes;
create policy educonect_post_likes_select_visible
  on public.post_likes
  for select
  to authenticated
  using (
    exists (
      select 1 from public.posts p
      where p.id = post_likes.post_id
    )
  );

drop policy if exists educonect_post_likes_insert_own on public.post_likes;
create policy educonect_post_likes_insert_own
  on public.post_likes
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.posts p
      where p.id = post_likes.post_id
    )
  );

drop policy if exists educonect_post_likes_delete_own on public.post_likes;
create policy educonect_post_likes_delete_own
  on public.post_likes
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists educonect_post_comments_select_visible on public.post_comments;
create policy educonect_post_comments_select_visible
  on public.post_comments
  for select
  to authenticated
  using (
    exists (
      select 1 from public.posts p
      where p.id = post_comments.post_id
    )
  );

drop policy if exists educonect_post_comments_insert_own on public.post_comments;
create policy educonect_post_comments_insert_own
  on public.post_comments
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.posts p
      where p.id = post_comments.post_id
    )
  );

drop policy if exists educonect_post_comments_update_own on public.post_comments;
create policy educonect_post_comments_update_own
  on public.post_comments
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists educonect_post_comments_delete_own on public.post_comments;
create policy educonect_post_comments_delete_own
  on public.post_comments
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

