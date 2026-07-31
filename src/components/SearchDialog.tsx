import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEntries, useAddEntry } from "@/hooks/useEntries";
import {
  searchAniList,
  getDisplayTitle,
  detectAppType,
  mapStatus,
  stripHtml,
  formatLabel,
  type AniListMedia,
  type AppType,
} from "@/lib/anilist";
import { CATEGORIES, categoryLabel, type Category, TYPE_LABELS } from "@/lib/categories";
import { Loader2, Plus, Check } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TYPE_FILTERS: Array<{ value: AppType | "ALL"; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "ANIME", label: "Anime" },
  { value: "MANGA", label: "Manga" },
  { value: "LIGHT_NOVEL", label: "Light Novel" },
];

export function SearchDialog({ open, onOpenChange }: Props) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [filter, setFilter] = useState<AppType | "ALL">("ALL");
  const [results, setResults] = useState<AniListMedia[]>([]);
  const [loading, setLoading] = useState(false);
  const [pendingId, setPendingId] = useState<number | null>(null);

  const { data: entries = [] } = useEntries();
  const addEntry = useAddEntry();

  const existingMap = useMemo(() => {
    const map = new Map<number, Category>();
    entries.forEach((e) => map.set(e.anilist_id, e.category));
    return map;
  }, [entries]);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    if (!debounced) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    searchAniList(debounced, filter, 20)
      .then((res) => {
        if (!cancelled) setResults(res);
      })
      .catch((err) => {
        if (!cancelled) {
          toast({ title: "Search failed", description: err.message, variant: "destructive" });
          setResults([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debounced, filter, open]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setDebounced("");
      setResults([]);
      setFilter("ALL");
    }
  }, [open]);

  async function handleAdd(media: AniListMedia, category: Category) {
    setPendingId(media.id);
    try {
      const appType = detectAppType(media);
      await addEntry.mutateAsync({
        anilist_id: media.id,
        title: getDisplayTitle(media.title),
        synopsis: stripHtml(media.description),
        type: appType,
        format: media.format,
        season: media.season,
        season_year: media.seasonYear,
        year: media.startDate?.year ?? media.seasonYear,
        episodes: media.episodes,
        chapters: media.chapters,
        volumes: media.volumes,
        duration: media.duration,
        genres: media.genres ?? [],
        release_status: mapStatus(media.status),
        cover_image: media.coverImage?.extraLarge ?? media.coverImage?.large ?? null,
        banner_image: media.bannerImage,
        category,
        is_favorite: false,
        rewatch_count: 0,
        quote: null,
      });
      toast({ title: "Added to library", description: getDisplayTitle(media.title) });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to add";
      toast({ title: "Could not add", description: msg, variant: "destructive" });
    } finally {
      setPendingId(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col gap-4 p-0 bg-card">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>Search AniList</DialogTitle>
        </DialogHeader>
        <div className="px-6 space-y-3">
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search anime, manga, or light novels..."
            className="bg-secondary border-border"
          />
          <div className="flex flex-wrap gap-2">
            {TYPE_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-medium border transition-colors",
                  filter === f.value
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary text-muted-foreground border-border hover:text-foreground",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-2">
          {loading && (
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full bg-secondary" />
              ))}
            </div>
          )}
          {!loading && debounced && results.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-12">No results found.</p>
          )}
          {!loading && !debounced && (
            <p className="text-sm text-muted-foreground text-center py-12">
              Start typing to search AniList...
            </p>
          )}
          {!loading &&
            results.map((m) => {
              const existing = existingMap.get(m.id);
              const appType = detectAppType(m);
              return (
                <div
                  key={m.id}
                  className="flex gap-3 p-3 rounded-lg bg-secondary/50 border border-border hover:bg-secondary transition-colors"
                >
                  {m.coverImage?.large ? (
                    <img
                      src={m.coverImage.large}
                      alt={getDisplayTitle(m.title)}
                      loading="lazy"
                      className="w-16 h-24 object-cover rounded-md flex-shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-24 rounded-md bg-muted flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm truncate">{getDisplayTitle(m.title)}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {TYPE_LABELS[appType]}
                      {m.format && ` · ${formatLabel(m.format)}`}
                      {m.startDate?.year && ` · ${m.startDate.year}`}
                    </p>
                    {m.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {stripHtml(m.description)}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 flex-shrink-0">
                    {existing ? (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground px-2 py-1">
                        <Check className="h-3 w-3" /> In {categoryLabel(existing, appType)}
                      </span>
                    ) : (
                      <div className="flex flex-col gap-1">
                        {CATEGORIES.map((c) => (
                          <Button
                            key={c}
                            size="sm"
                            variant={c === "PLANNING" ? "default" : "ghost"}
                            className="h-7 text-xs justify-start"
                            disabled={pendingId === m.id}
                            onClick={() => handleAdd(m, c)}
                          >
                            {pendingId === m.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Plus className="h-3 w-3" />
                            )}
                            {categoryLabel(c, appType)}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </DialogContent>
    </Dialog>
  );
}