import { useEffect, useState } from "react";
import { useNavigate, useParams, Link, useLocation } from "react-router-dom";
import { ArrowLeft, Heart, Trash2, Calendar, Clock, Film, BookOpen, Activity, RotateCcw, Quote, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEntry, useUpdateEntry, useDeleteEntry } from "@/hooks/useEntries";
import {
  CATEGORIES,
  categoryColor,
  categoryLabel,
  TYPE_LABELS,
  type Category,
} from "@/lib/categories";
import { formatLabel } from "@/lib/anilist";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { AppLayout } from "@/components/AppLayout";

const TitleDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const backTo = (location.state as { from?: string } | null)?.from ?? "/library";
  const { data: entry, isLoading } = useEntry(id);
  const updateEntry = useUpdateEntry();
  const deleteEntry = useDeleteEntry();

  useEffect(() => {
    if (entry) document.title = `${entry.title} · Otaku Shelf`;
    return () => {
      document.title = "Otaku Shelf";
    };
  }, [entry]);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6">
          <Skeleton className="h-64 w-full bg-card rounded-xl" />
          <div className="max-w-5xl mx-auto mt-6 space-y-3">
            <Skeleton className="h-8 w-2/3 bg-card rounded-xl" />
            <Skeleton className="h-4 w-1/2 bg-card rounded-xl" />
            <Skeleton className="h-32 w-full bg-card rounded-xl" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!entry) {
    return (
      <AppLayout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
          <h1 className="text-2xl font-semibold mb-2">Title not found</h1>
          <p className="text-muted-foreground mb-4">It may have been removed from your library.</p>
          <Link to="/library">
            <Button>Back to library</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  const isReading = entry.type === "MANGA" || entry.type === "LIGHT_NOVEL";

  function handleDelete() {
    if (!entry) return;
    deleteEntry.mutate(entry.id, {
      onSuccess: () => {
        toast({ title: "Removed", description: entry.title });
        navigate(backTo);
      },
    });
  }

  return (
    <AppLayout>
      <div className="min-h-[calc(100vh-4rem)] bg-background text-foreground lg:min-h-screen">
        {/* Banner */}
        <div className="relative h-48 sm:h-64 md:h-80 lg:h-96 overflow-hidden">
          {entry.banner_image ? (
            <img
              src={entry.banner_image}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full" style={{ background: "var(--gradient-hero)" }} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
          <button
            onClick={() => navigate(backTo)}
            className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background/80 backdrop-blur border border-border/50 hover:bg-background transition-colors text-sm"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        </div>

        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 sm:-mt-32 md:-mt-36 relative">
          <div className="flex flex-col sm:flex-row gap-6 sm:gap-8">
            {/* Cover */}
            <div className="flex-shrink-0 mx-auto sm:mx-0 sm:-mt-4">
              {entry.cover_image ? (
                <img
                  src={entry.cover_image}
                  alt={entry.title}
                  className="w-36 sm:w-44 md:w-48 lg:w-56 aspect-[2/3] object-cover rounded-xl shadow-[var(--shadow-elegant)] border border-border/50"
                />
              ) : (
                <div className="w-36 sm:w-44 md:w-48 lg:w-56 aspect-[2/3] rounded-xl bg-card border border-border" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 sm:pt-8 md:pt-10">
              <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-semibold"
                  style={{ backgroundColor: `${categoryColor(entry.category)}20`, color: categoryColor(entry.category) }}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: categoryColor(entry.category) }} />
                  {categoryLabel(entry.category, entry.type)}
                </span>
                <span>{TYPE_LABELS[entry.type]}</span>
                {entry.format && <span>· {formatLabel(entry.format)}</span>}
              </div>

              <h1 className="text-[clamp(1.5rem,3.5vw,2.25rem)] font-bold tracking-tight leading-tight">{entry.title}</h1>

              {/* Quick meta */}
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-muted-foreground">
                {entry.year && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {entry.season ? `${entry.season.charAt(0)}${entry.season.slice(1).toLowerCase()} ` : ""}
                    {entry.year}
                  </span>
                )}
                {entry.release_status && (
                  <span className="inline-flex items-center gap-1">
                    <Activity className="h-3 w-3" />
                    {entry.release_status}
                  </span>
                )}
                {entry.duration && entry.type === "ANIME" && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {entry.duration} min/ep
                  </span>
                )}
                {entry.episodes && entry.type === "ANIME" && (
                  <span className="inline-flex items-center gap-1">
                    <Film className="h-3 w-3" />
                    {entry.episodes} episodes
                  </span>
                )}
                {entry.chapters && isReading && (
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3 w-3" />
                    {entry.chapters} chapters
                  </span>
                )}
                {entry.volumes && isReading && (
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3 w-3" />
                    {entry.volumes} volumes
                  </span>
                )}
              </div>

              {/* Genres */}
              {entry.genres && entry.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {entry.genres.map((g) => (
                    <span key={g} className="text-xs px-2.5 py-1 rounded-lg bg-secondary/60 border border-border/50 font-medium">
                      {g}
                    </span>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 mt-6">
                <Select
                  value={entry.category}
                  onValueChange={(v) =>
                    updateEntry.mutate({ id: entry.id, patch: { category: v as Category } })
                  }
                >
                  <SelectTrigger className="h-10 w-full sm:w-[200px] bg-card border-border rounded-xl">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: categoryColor(entry.category) }} />
                      <SelectValue />
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: categoryColor(c) }} />
                          {categoryLabel(c, entry.type)}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  onClick={() =>
                    updateEntry.mutate({ id: entry.id, patch: { is_favorite: !entry.is_favorite } })
                  }
                  className="rounded-xl"
                >
                  <Heart
                    className={cn("h-4 w-4", entry.is_favorite && "fill-[hsl(var(--favorite))] text-[hsl(var(--favorite))]")}
                  />
                  {entry.is_favorite ? "Favorited" : "Favorite"}
                </Button>

                <Button
                  variant="outline"
                  onClick={() =>
                    updateEntry.mutate({ id: entry.id, patch: { rewatch_count: (entry.rewatch_count ?? 0) + 1 } })
                  }
                  title="Click to add a rewatch"
                  className="rounded-xl"
                >
                  <RotateCcw className="h-4 w-4" />
                  Rewatched {entry.rewatch_count ?? 0}x
                </Button>

                <Button variant="ghost" onClick={handleDelete} className="text-destructive hover:text-destructive hover:bg-destructive/10 rounded-xl">
                  <Trash2 className="h-4 w-4" />
                  Remove
                </Button>
              </div>
            </div>
          </div>

          {/* Synopsis */}
          {entry.synopsis && (
            <section className="mt-10 mb-8">
              <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                Synopsis
              </h2>
              <div className="rounded-xl border border-border/50 bg-card/40 px-5 py-4">
                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line text-foreground/90">
                  {entry.synopsis}
                </p>
              </div>
            </section>
          )}

          {/* Iconic quotes */}
          <TitleQuotes anilistId={entry.anilist_id} title={entry.title} type={entry.type} />
        </div>
      </div>
    </AppLayout>
  );
};

function TitleQuotes({ anilistId, title, type }: { anilistId: number; title: string; type: string }) {
  const [quotes, setQuotes] = useState<Array<{ id: string; quote: string; character_name: string | null }>>([]);
  const [loading, setLoading] = useState(true);
  const [fetchingMore, setFetchingMore] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data } = await (await import("@/integrations/supabase/client")).supabase
        .from("title_quotes")
        .select("id, quote, character_name")
        .eq("anilist_id", anilistId)
        .order("created_at", { ascending: true });
      if (cancelled) return;
      const rows = data ?? [];
      setQuotes(rows);
      setLoading(false);
      if (rows.length === 0) {
        await loadMore(true);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anilistId]);

  async function loadMore(silent = false) {
    if (!silent) setFetchingMore(true); else setLoading(true);
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data, error } = await supabase.functions.invoke("fetch-quotes", { body: { title, type, anilist_id: anilistId } });
      if (error) { toast({ title: "Couldn't fetch quotes", description: error.message, variant: "destructive" }); return; }
      const inserted: Array<{ id: string; quote: string; character_name: string | null }> = data?.inserted ?? [];
      if (inserted.length === 0) { if (!silent) toast({ title: "No quotes found for this title." }); return; }
      setQuotes((prev) => [...prev, ...inserted.map((r) => ({ id: r.id, quote: r.quote, character_name: r.character_name }))]);
    } finally { setFetchingMore(false); setLoading(false); }
  }

  return (
    <section className="mt-8">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <Quote className="h-3.5 w-3.5" /> Iconic quotes
        </h2>
        <button onClick={() => loadMore(false)} disabled={fetchingMore || loading} className="text-xs text-muted-foreground hover:text-primary disabled:opacity-50 transition-colors">
          {fetchingMore ? "Fetching…" : "Fetch more"}
        </button>
      </div>
      {loading && quotes.length === 0 ? (
        <div className="rounded-xl border border-border/50 px-5 py-4 text-sm text-muted-foreground" style={{ background: "var(--gradient-quote)" }}>
          Gathering memorable quotes…
        </div>
      ) : quotes.length === 0 ? (
        <div className="rounded-xl border border-border/50 px-5 py-4 text-sm text-muted-foreground" style={{ background: "var(--gradient-quote)" }}>
          No quotes found yet for this title.
        </div>
      ) : (
        <div className="space-y-2.5">
          {quotes.map((q) => (
            <blockquote key={q.id} className="rounded-xl border border-border/50 px-5 py-4 italic text-foreground/95" style={{ background: "var(--gradient-quote)" }}>
              <p>"{q.quote}"</p>
              {q.character_name && (
                <footer className="mt-1.5 not-italic text-xs uppercase tracking-wider text-muted-foreground">— {q.character_name}</footer>
              )}
            </blockquote>
          ))}
        </div>
      )}
    </section>
  );
}

export default TitleDetail;
