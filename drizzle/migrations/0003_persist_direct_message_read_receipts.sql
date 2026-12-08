GRANT UPDATE (read_at) ON public.direct_messages TO authenticated;
CREATE POLICY "Recipients can mark messages read" ON public.direct_messages FOR UPDATE TO authenticated USING (receiver_id = auth.uid()) WITH CHECK (receiver_id = auth.uid());
CREATE OR REPLACE FUNCTION public.guard_direct_message_read_update() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF auth.uid() IS DISTINCT FROM OLD.receiver_id THEN RAISE EXCEPTION 'Only the recipient can mark this message as read' USING ERRCODE = '42501'; END IF;
    IF (to_jsonb(NEW) - 'read_at') IS DISTINCT FROM (to_jsonb(OLD) - 'read_at') THEN RAISE EXCEPTION 'Only read_at can be changed' USING ERRCODE = '42501'; END IF;
    IF NEW.read_at IS NULL OR (OLD.read_at IS NOT NULL AND NEW.read_at IS DISTINCT FROM OLD.read_at) THEN RAISE EXCEPTION 'Read receipts cannot be reset' USING ERRCODE = '42501'; END IF;
    NEW.read_at := coalesce(OLD.read_at, now());
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.guard_direct_message_read_update() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER guard_direct_message_read_update BEFORE UPDATE ON public.direct_messages FOR EACH ROW EXECUTE FUNCTION public.guard_direct_message_read_update();
CREATE INDEX IF NOT EXISTS dm_unread_receiver_idx ON public.direct_messages (receiver_id, sender_id) WHERE read_at IS NULL;
CREATE INDEX IF NOT EXISTS dm_sender_created_idx ON public.direct_messages (sender_id, created_at DESC, id);
CREATE INDEX IF NOT EXISTS dm_receiver_created_idx ON public.direct_messages (receiver_id, created_at DESC, id);