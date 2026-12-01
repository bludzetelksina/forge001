ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';
CREATE INDEX IF NOT EXISTS projects_tags_gin ON public.projects USING gin (tags);

CREATE OR REPLACE FUNCTION public.shares_project_with(_other uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH mine AS (
    SELECT p.id FROM public.projects p WHERE p.owner_id = auth.uid()
    UNION SELECT m.project_id FROM public.project_members m WHERE m.user_id = auth.uid() AND m.status = 'accepted'
  )
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM mine WHERE mine.id IN (
      SELECT p.id FROM public.projects p WHERE p.owner_id = _other
      UNION SELECT m.project_id FROM public.project_members m WHERE m.user_id = _other AND m.status = 'accepted'
    )
  )
$$;
REVOKE ALL ON FUNCTION public.shares_project_with(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shares_project_with(uuid) TO authenticated;

DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Profiles viewable by self and collaborators" ON public.profiles;
CREATE POLICY "Profiles viewable by self and collaborators" ON public.profiles
FOR SELECT TO authenticated
USING (id = auth.uid() OR public.shares_project_with(id));