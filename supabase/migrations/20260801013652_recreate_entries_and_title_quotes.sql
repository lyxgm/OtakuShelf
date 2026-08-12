/*
# Recreate entries and title_quotes tables

The public schema was empty (tables had been dropped or the project was reset).
This migration recreates the two tables the app needs, with proper RLS.

1. New Tables
- `entries`: stores each title a user has added to their library (anime, manga, or light novel).
  - `id` (uuid, primary key)
  - `anilist_id` (integer, unique — the AniList ID of the title)
  - `title` (text, not null)
  - `synopsis` (text, nullable)
  - `type` (text, check: ANIME / MANGA / LIGHT_NOVEL)
  - `format`, `season`, `release_status` (text, nullable — metadata from AniList)
  - `season_year`, `year`, `episodes`, `chapters`, `volumes`, `duration` (integer, nullable)
  - `genres` (text[], default '{}')
  - `cover_image`, `banner_image` (text, nullable — image URLs)
  - `category` (text, default 'PLANNING', check: CURRENT / COMPLETED / PLANNING / DROPPED)
  - `is_favorite` (boolean, default false)
  - `rewatch_count` (integer, default 0)
  - `quote` (text, nullable — a user-pinned quote)
  - `user_id` (uuid, not null, default auth.uid() — owner of the row)
  - `created_at`, `updated_at` (timestamptz, default now())

- `title_quotes`: shared cache of character quotes fetched from Animechan.
  - `id` (uuid, primary key)
  - `anilist_id` (integer, not null)
  - `title` (text, not null)
  - `quote` (text, not null)
  - `character_name` (text, nullable)
  - `source` (text, default 'ai')
  - `created_at` (timestamptz, default now())

2. Security
- RLS enabled on both tables.
- `entries`: owner-scoped CRUD — each authenticated user can only SELECT, INSERT, UPDATE, DELETE their own rows (auth.uid() = user_id).
- `title_quotes`: SELECT open to authenticated (shared cache); INSERT/UPDATE/DELETE restricted to the service role (done via edge function, not the anon client).
- `user_id` on entries defaults to auth.uid() so frontend inserts that omit user_id still satisfy the INSERT WITH CHECK.
*/

CREATE TABLE IF NOT EXISTS public.entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anilist_id integer NOT NULL UNIQUE,
  title text NOT NULL,
  synopsis text,
  type text NOT NULL CHECK (type = ANY (ARRAY['ANIME'::text, 'MANGA'::text, 'LIGHT_NOVEL'::text])),
  format text,
  season text,
  season_year integer,
  year integer,
  episodes integer,
  chapters integer,
  volumes integer,
  duration integer,
  genres text[] DEFAULT '{}'::text[],
  release_status text,
  cover_image text,
  banner_image text,
  category text NOT NULL DEFAULT 'PLANNING' CHECK (category = ANY (ARRAY['CURRENT'::text, 'COMPLETED'::text, 'PLANNING'::text, 'DROPPED'::text])),
  is_favorite boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  rewatch_count integer NOT NULL DEFAULT 0,
  quote text,
  user_id uuid NOT NULL DEFAULT auth.uid()
);

ALTER TABLE public.entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own entries" ON public.entries;
CREATE POLICY "Users can read own entries"
  ON public.entries FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own entries" ON public.entries;
CREATE POLICY "Users can insert own entries"
  ON public.entries FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own entries" ON public.entries;
CREATE POLICY "Users can update own entries"
  ON public.entries FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own entries" ON public.entries;
CREATE POLICY "Users can delete own entries"
  ON public.entries FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.title_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anilist_id integer NOT NULL,
  title text NOT NULL,
  quote text NOT NULL,
  character_name text,
  source text NOT NULL DEFAULT 'ai',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.title_quotes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated can read title_quotes" ON public.title_quotes;
CREATE POLICY "Authenticated can read title_quotes"
  ON public.title_quotes FOR SELECT
  TO authenticated USING (true);

-- Grant table privileges so PostgREST can see the tables in its schema cache
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.entries TO authenticated;
GRANT SELECT ON TABLE public.title_quotes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.title_quotes TO anon;

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
