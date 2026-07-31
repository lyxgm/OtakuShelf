-- ENTRIES: owner-scoped access
ALTER TABLE public.entries ADD COLUMN IF NOT EXISTS user_id uuid;
ALTER TABLE public.entries ALTER COLUMN user_id SET DEFAULT auth.uid();

DROP POLICY IF EXISTS "Public can read entries" ON public.entries;
DROP POLICY IF EXISTS "Public can insert entries" ON public.entries;
DROP POLICY IF EXISTS "Public can update entries" ON public.entries;
DROP POLICY IF EXISTS "Public can delete entries" ON public.entries;

REVOKE ALL ON public.entries FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.entries TO authenticated;
GRANT ALL ON public.entries TO service_role;

CREATE POLICY "Users can read own entries"
  ON public.entries FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own entries"
  ON public.entries FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own entries"
  ON public.entries FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own entries"
  ON public.entries FOR DELETE TO authenticated
  USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_entries_user_id ON public.entries(user_id);

-- TITLE_QUOTES: shared read-only cache, written only by the server
DROP POLICY IF EXISTS "Public can read title_quotes" ON public.title_quotes;
DROP POLICY IF EXISTS "Public can insert title_quotes" ON public.title_quotes;
DROP POLICY IF EXISTS "Public can delete title_quotes" ON public.title_quotes;

REVOKE ALL ON public.title_quotes FROM anon;
GRANT SELECT ON public.title_quotes TO authenticated;
GRANT ALL ON public.title_quotes TO service_role;

CREATE POLICY "Authenticated can read title_quotes"
  ON public.title_quotes FOR SELECT TO authenticated
  USING (true);
