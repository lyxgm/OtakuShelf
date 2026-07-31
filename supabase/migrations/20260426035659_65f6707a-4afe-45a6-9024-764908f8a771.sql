CREATE TABLE public.entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  anilist_id INTEGER NOT NULL UNIQUE,
  title TEXT NOT NULL,
  synopsis TEXT,
  type TEXT NOT NULL CHECK (type IN ('ANIME','MANGA','LIGHT_NOVEL')),
  format TEXT,
  season TEXT,
  season_year INTEGER,
  year INTEGER,
  episodes INTEGER,
  chapters INTEGER,
  volumes INTEGER,
  duration INTEGER,
  genres TEXT[] DEFAULT '{}',
  release_status TEXT,
  cover_image TEXT,
  banner_image TEXT,
  category TEXT NOT NULL DEFAULT 'PLANNING' CHECK (category IN ('CURRENT','COMPLETED','PLANNING','DROPPED')),
  is_favorite BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read entries" ON public.entries FOR SELECT USING (true);
CREATE POLICY "Public can insert entries" ON public.entries FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can update entries" ON public.entries FOR UPDATE USING (true);
CREATE POLICY "Public can delete entries" ON public.entries FOR DELETE USING (true);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER entries_updated_at
BEFORE UPDATE ON public.entries
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX entries_category_idx ON public.entries(category);
CREATE INDEX entries_type_idx ON public.entries(type);
CREATE INDEX entries_favorite_idx ON public.entries(is_favorite);