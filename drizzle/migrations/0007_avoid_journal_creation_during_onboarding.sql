CREATE OR REPLACE FUNCTION public.tg_auto_subscribe_news()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.communities%ROWTYPE; channel_id uuid; channel_scope public.news_channel_scope;
BEGIN
 SELECT * INTO c FROM public.communities WHERE id = NEW.community_id;
 IF NOT FOUND THEN RETURN NEW; END IF;
 CASE c.type WHEN 'university' THEN channel_scope := 'university'; WHEN 'campus' THEN channel_scope := 'campus'; WHEN 'course' THEN channel_scope := 'course'; ELSE RETURN NEW; END CASE;
 SELECT id INTO channel_id FROM public.news_channels
 WHERE scope = channel_scope AND status = 'approved'
 AND university_id IS NOT DISTINCT FROM c.university_id
 AND campus_id IS NOT DISTINCT FROM c.campus_id
 AND course_id IS NOT DISTINCT FROM c.course_id
 ORDER BY created_at, id LIMIT 1;
 IF channel_id IS NOT NULL THEN
  INSERT INTO public.news_subscriptions(channel_id,user_id) VALUES(channel_id,NEW.user_id) ON CONFLICT DO NOTHING;
 END IF;
 RETURN NEW;
END $$;