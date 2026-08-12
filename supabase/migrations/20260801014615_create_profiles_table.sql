/*
# Create profiles table

Each authenticated user gets one profile row, created lazily on first access.
Stores public-facing display info: username, bio, location, avatar/banner URLs.

1. New Tables
- `profiles`
  - `id` (uuid, PK, references auth.users ON DELETE CASCADE)
  - `username` (text, nullable — display name, can be same as email prefix)
  - `bio` (text, nullable — short biography)
  - `location` (text, nullable)
  - `avatar_url` (text, nullable — future: custom avatar)
  - `banner_url` (text, nullable — future: custom banner)
  - `created_at`, `updated_at` (timestamptz)

2. Security
- RLS enabled.
- SELECT: any authenticated user can read any profile (social features).
- INSERT/UPDATE/DELETE: only the profile owner (auth.uid() = id).
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text,
  bio text,
  location text,
  avatar_url text,
  banner_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated can read profiles" ON public.profiles;
CREATE POLICY "Authenticated can read profiles"
  ON public.profiles FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can delete own profile" ON public.profiles;
CREATE POLICY "Users can delete own profile"
  ON public.profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.profiles TO authenticated;

NOTIFY pgrst, 'reload schema';
