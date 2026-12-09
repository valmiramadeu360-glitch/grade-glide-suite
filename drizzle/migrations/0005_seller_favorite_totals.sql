CREATE OR REPLACE FUNCTION public.get_shop_favorite_totals(_shop_id uuid)
RETURNS TABLE(listing_id uuid, favorite_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
 SELECT l.id, count(f.user_id) FROM public.listings l
 JOIN public.shops s ON s.id = l.shop_id
 LEFT JOIN public.listing_favorites f ON f.listing_id = l.id
 WHERE s.id = _shop_id AND s.owner_user_id = auth.uid()
 GROUP BY l.id;
$$;
REVOKE ALL ON FUNCTION public.get_shop_favorite_totals(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_shop_favorite_totals(uuid) TO authenticated, service_role;