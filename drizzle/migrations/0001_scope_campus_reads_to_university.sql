DROP POLICY IF EXISTS "transport_reports_read" ON public.transport_reports;
CREATE POLICY "transport_reports_read" ON public.transport_reports FOR SELECT TO authenticated
USING (public.route_in_my_university(route_id) OR (select public.is_admin()));

DROP POLICY IF EXISTS "library_reports_read" ON public.library_room_reports;
CREATE POLICY "library_reports_read" ON public.library_room_reports FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.library_rooms r WHERE r.id = room_id AND public.campus_in_my_university(r.campus_id)) OR (select public.is_admin()));

DROP POLICY IF EXISTS "communities readable by everyone" ON public.communities;
CREATE POLICY "communities readable by university" ON public.communities FOR SELECT TO authenticated
USING (university_id = (select public.my_university_id()) OR (select public.is_admin()));

DROP POLICY IF EXISTS "academic_units_read_authenticated" ON public.academic_units;
CREATE POLICY "academic_units_read_authenticated" ON public.academic_units FOR SELECT TO authenticated
USING (public.campus_in_my_university(campus_id) OR (select public.is_admin()));

DROP POLICY IF EXISTS "academic_cohorts_read_authenticated" ON public.academic_cohorts;
CREATE POLICY "academic_cohorts_read_authenticated" ON public.academic_cohorts FOR SELECT TO authenticated
USING (public.course_in_my_university(course_id) OR (select public.is_admin()));

DROP POLICY IF EXISTS "campus_maps_readable_by_authenticated" ON storage.objects;
CREATE POLICY "campus_maps_readable_by_authenticated" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'campus-media' AND (storage.foldername(name))[1] = 'campus-maps'
  AND ((select public.is_admin()) OR public.campus_in_my_university(
    CASE WHEN substring(storage.filename(name) from 1 for 36) ~ '^[0-9a-f-]{36}$'
      THEN substring(storage.filename(name) from 1 for 36)::uuid END)));

DROP POLICY IF EXISTS "ru_menus_read_authenticated" ON storage.objects;
CREATE POLICY "ru_menus_read_authenticated" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'ru-menus' AND (owner_id = (select auth.uid()::text) OR (select public.is_admin())
  OR (owner IS NOT NULL AND public.same_university((select auth.uid()), owner))));