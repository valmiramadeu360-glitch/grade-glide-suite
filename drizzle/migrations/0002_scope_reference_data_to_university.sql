DROP POLICY IF EXISTS "Leitura pública de localizações" ON public.transport_live_locations;
CREATE POLICY "tenant_transport_live_locations_select" ON public.transport_live_locations FOR SELECT TO authenticated
USING (public.route_in_my_university(route_id) OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "Leitura pública de exceções" ON public.ru_exceptions;
CREATE POLICY "tenant_ru_exceptions_select" ON public.ru_exceptions FOR SELECT TO authenticated
USING (public.campus_in_my_university(campus_id) OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "Leitura pública de horários" ON public.ru_schedules;
CREATE POLICY "tenant_ru_schedules_select" ON public.ru_schedules FOR SELECT TO authenticated
USING (public.campus_in_my_university(campus_id) OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "Leitura pública de relatos" ON public.ru_crowdsource_reports;
CREATE POLICY "tenant_ru_crowdsource_reports_select" ON public.ru_crowdsource_reports FOR SELECT TO authenticated
USING (public.campus_in_my_university(campus_id) OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "subjects readable by signed-in users" ON public.subjects;
CREATE POLICY "tenant_subjects_select" ON public.subjects FOR SELECT TO authenticated
USING (public.course_in_my_university(course_id) OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "Catálogo de disciplinas é público para leitura" ON public.institution_disciplines;
CREATE POLICY "tenant_institution_disciplines_select" ON public.institution_disciplines FOR SELECT TO authenticated
USING (public.course_in_my_university(course_id) OR (SELECT public.my_university_id()) IS NULL OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "Blocos do campus são públicos" ON public.campus_blocks;
DROP POLICY IF EXISTS "Alunos logados podem ver o status do RU" ON public.ru_status_reports;
DROP POLICY IF EXISTS "ru_notices_select" ON public.ru_notices;
DROP POLICY IF EXISTS "ru_restaurants_select" ON public.ru_restaurants;
DROP POLICY IF EXISTS "ru_menus_select" ON public.ru_menus;
DROP POLICY IF EXISTS "scholarship_calls_read" ON public.scholarship_calls;

DROP POLICY IF EXISTS "universities readable by everyone" ON public.universities;
CREATE POLICY "tenant_universities_select" ON public.universities FOR SELECT TO authenticated
USING (id = (SELECT public.my_university_id()) OR (SELECT public.my_university_id()) IS NULL OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "campuses readable by everyone" ON public.campuses;
CREATE POLICY "tenant_campuses_select" ON public.campuses FOR SELECT TO authenticated
USING (university_id = (SELECT public.my_university_id()) OR (SELECT public.my_university_id()) IS NULL OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "courses readable by everyone" ON public.courses;
CREATE POLICY "tenant_courses_select" ON public.courses FOR SELECT TO authenticated
USING (public.course_in_my_university(id) OR (SELECT public.my_university_id()) IS NULL OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "marketplace_media_read" ON storage.objects;