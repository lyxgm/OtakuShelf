-- Create cached quotes table per anilist title
CREATE TABLE public.title_quotes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  anilist_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  quote TEXT NOT NULL,
  character_name TEXT,
  source TEXT NOT NULL DEFAULT 'ai',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_title_quotes_anilist ON public.title_quotes(anilist_id);

ALTER TABLE public.title_quotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read title_quotes" ON public.title_quotes FOR SELECT USING (true);
CREATE POLICY "Public can insert title_quotes" ON public.title_quotes FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can delete title_quotes" ON public.title_quotes FOR DELETE USING (true);