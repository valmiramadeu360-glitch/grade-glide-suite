CREATE OR REPLACE FUNCTION public.get_my_conversations(_offset integer DEFAULT 0, _limit integer DEFAULT 30)
RETURNS TABLE(user_id uuid, last_message text, last_message_at timestamptz, unread_count bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  WITH mine AS (
    SELECT id, CASE WHEN sender_id = auth.uid() THEN receiver_id ELSE sender_id END AS partner_id,
      content, created_at, (receiver_id = auth.uid() AND read_at IS NULL) AS unread
    FROM public.direct_messages WHERE sender_id = auth.uid() OR receiver_id = auth.uid()
  ), ranked AS (
    SELECT partner_id, content, created_at,
      count(*) FILTER (WHERE unread) OVER (PARTITION BY partner_id) AS unread_count,
      row_number() OVER (PARTITION BY partner_id ORDER BY created_at DESC, id DESC) AS position
    FROM mine
  )
  SELECT partner_id, content, created_at, unread_count FROM ranked WHERE position = 1
  ORDER BY created_at DESC, partner_id
  LIMIT least(greatest(_limit, 1), 50) OFFSET greatest(_offset, 0);
$$;
REVOKE ALL ON FUNCTION public.get_my_conversations(integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_conversations(integer, integer) TO authenticated;