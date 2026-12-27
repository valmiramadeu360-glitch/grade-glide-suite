-- EduConect launch preparation: indexes for the busiest social and commerce paths.
-- These indexes do not change row visibility or application behavior.

-- Main feed: tenant-scoped chronological pagination with a stable tie-breaker.
create index if not exists idx_posts_university_created_id
  on public.posts (university_id, created_at desc, id desc);

-- Community sections and chat are always scoped to one community.
create index if not exists idx_posts_community_tag_created
  on public.posts (community_id, tag, created_at desc);

create index if not exists idx_community_members_user_community
  on public.community_members (user_id, community_id);

create index if not exists idx_community_messages_community_created
  on public.community_messages (community_id, created_at desc);

-- Feed interaction lookups and per-post counts.
create index if not exists idx_post_likes_post_user
  on public.post_likes (post_id, user_id);

create index if not exists idx_post_comments_post_created
  on public.post_comments (post_id, created_at desc);

-- Marketplace browsing and seller inventory.
create index if not exists idx_listings_university_tipo_recent
  on public.listings (university_id, tipo, created_at desc)
  where is_active = true;

create index if not exists idx_listings_shop_recent
  on public.listings (shop_id, created_at desc);

create index if not exists idx_shops_university_tipo_active
  on public.shops (university_id, tipo)
  where is_active = true;

create index if not exists idx_listing_favorites_user_listing
  on public.listing_favorites (user_id, listing_id);
