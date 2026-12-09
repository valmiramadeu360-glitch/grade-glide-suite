CREATE OR REPLACE FUNCTION public.resolve_moderation_report(_kind text, _report_id uuid, _remove boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$ DECLARE target uuid; BEGIN
 IF auth.uid() IS NULL OR NOT public.is_admin() THEN RAISE EXCEPTION 'Acesso negado'; END IF;
 IF _kind = 'post' THEN
  SELECT post_id INTO target FROM public.post_reports WHERE id = _report_id FOR UPDATE;
  IF target IS NULL THEN RAISE EXCEPTION 'Denúncia não encontrada'; END IF;
  UPDATE public.post_reports SET status = CASE WHEN _remove THEN 'resolved'::public.report_status ELSE 'dismissed'::public.report_status END WHERE id = _report_id;
  IF _remove THEN DELETE FROM public.posts WHERE id = target; END IF;
 ELSIF _kind = 'listing' THEN
  SELECT listing_id INTO target FROM public.listing_reports WHERE id = _report_id FOR UPDATE;
  IF target IS NULL THEN RAISE EXCEPTION 'Denúncia não encontrada'; END IF;
  IF _remove THEN
   UPDATE public.listings SET is_active = false WHERE id = target;
   UPDATE public.listing_reports SET status = 'removido' WHERE listing_id = target AND status = 'pendente';
  ELSE UPDATE public.listing_reports SET status = 'revisado' WHERE id = _report_id;
  END IF;
 ELSE RAISE EXCEPTION 'Tipo inválido'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.resolve_moderation_report(text, uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.resolve_moderation_report(text, uuid, boolean) TO authenticated, service_role;