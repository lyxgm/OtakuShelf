import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Quote, Heart, Loader2 } from "lucide-react";
import { useEntries, type Entry } from "@/hooks/useEntries";
import { supabase } from "@/integrations/supabase/client";

interface CachedQuote {
  id: string;
  anilist_id: number;
  title: string;
  quote: string;
  character_name: string | null;
  source: string;
}

interface DisplayQuote extends CachedQuote {
  entryId: string;
}

export function FavoriteQuotes() {
  const { data: entries = [] } = useEntries();

  const favorites = useMemo(() => entries.filter((e) => e.is_favorite), [entries]);

  const [quotes, setQuotes] = useState<DisplayQuote[]>([]);
  const [loading, setLoading] = useState(false);
  const fetchedFor = useRef<Set<number>>(new Set());

  // Load cached quotes for current favorites + trigger fetch for any missing
  useEffect(() => {
    if (favorites.length === 0) {
      setQuotes([]);
      return;
    }

    let cancelled = false;
    const ids = favorites.map((f) => f.anilist_id);

    (async () => {
      setLoading(true);
      const { data: cached } = await supabase
        .from("title_quotes")
        .select("*")
        .in("anilist_id", ids);

      if (cancelled) return;

      const cachedRows = (cached ?? []) as CachedQuote[];
      const haveIds = new Set(cachedRows.map((r) => r.anilist_id));

      // Map cached rows to entries
      const display: DisplayQuote[] = cachedRows
        .map((row) => {
          const entry = favorites.find((f) => f.anilist_id === row.anilist_id);
          if (!entry) return null;
          return { ...row, entryId: entry.id };
        })
        .filter((x): x is DisplayQuote => x !== null);

      setQuotes(display);
      setLoading(false);

      // Fetch for favorites missing from cache (one at a time, in background)
      const missing = favorites.filter(
        (f) => !haveIds.has(f.anilist_id) && !fetchedFor.current.has(f.anilist_id),
      );

      for (const entry of missing) {
        if (cancelled) return;
        fetchedFor.current.add(entry.anilist_id);
        await fetchQuotesFor(entry, (newRows) => {
          if (cancelled) return;
          setQuotes((prev) => [
            ...prev,
            ...newRows.map((r) => ({ ...r, entryId: entry.id })),
          ]);
        });
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [favorites.map((f) => f.id).join(",")]);

  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    if (quotes.length > 0) setIndex(Math.floor(Math.random() * quotes.length));
  }, [quotes.length === 0]);

  useEffect(() => {
    if (index >= quotes.length) setIndex(0);
  }, [quotes.length, index]);

  useEffect(() => {
    if (quotes.length < 2) return;
    const id = setInterval(() => rotate(), 60000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quotes.length]);

  function rotate() {
    setFade(false);
    setTimeout(() => {
      setIndex((i) => {
        if (quotes.length < 2) return 0;
        let next = Math.floor(Math.random() * quotes.length);
        if (next === i) next = (i + 1) % quotes.length;
        return next;
      });
      setFade(true);
    }, 220);
  }

  if (favorites.length === 0) {
    return (
      <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
        <Heart className="h-3.5 w-3.5 text-[hsl(var(--favorite))]" />
        Mark titles as favorites to see iconic quotes here.
      </p>
    );
  }

  if (quotes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Quote className="h-3.5 w-3.5" />
        )}
        Gathering memorable quotes from your favorites…
      </p>
    );
  }

  const current = quotes[index];

  return (
    <div className="mt-2 max-w-xl">
      <div
        className={`transition-opacity duration-300 ${
          fade ? "opacity-100" : "opacity-0"
        }`}
      >
        <p className="flex items-start gap-1.5 text-sm italic leading-snug text-foreground/90 line-clamp-2">
          <Quote className="h-3 w-3 text-primary/70 flex-shrink-0 mt-1" />
          <span>{current.quote}</span>
        </p>
        <p className="mt-1 pl-[18px] text-[11px] uppercase tracking-wider text-muted-foreground/80 truncate">
          {current.character_name && (
            <span className="text-foreground/60">{current.character_name} — </span>
          )}
          <Link
            to={`/title/${current.entryId}`}
            className="hover:text-primary transition-colors"
          >
            {current.title}
          </Link>
        </p>
      </div>
    </div>
  );
}

async function fetchQuotesFor(
  entry: Entry,
  onResult: (rows: CachedQuote[]) => void,
) {
  try {
    const { data, error } = await supabase.functions.invoke("fetch-quotes", {
      body: {
        title: entry.title,
        type: entry.type,
        anilist_id: entry.anilist_id,
      },
    });
    if (error) {
      console.error("fetch-quotes invoke error", error);
      return;
    }
    const inserted: CachedQuote[] = data?.inserted ?? [];
    if (inserted.length === 0) return;
    onResult(inserted);
  } catch (e) {
    console.error("fetchQuotesFor failed", e);
  }
}
