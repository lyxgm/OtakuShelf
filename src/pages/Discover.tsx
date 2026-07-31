import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Compass, Loader2, Plus, Check, Flame, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  browseAniList,
  detectAppType,
  formatLabel,
  getDisplayTitle,
  mapStatus,
  stripHtml,
  type AniListMedia,
  type AppType,
} from "@/lib/anilist";
import { useEntries, useAddEntry } from "@/hooks/useEntries";
import { CATEGORIES, categoryLabel, TYPE_LABELS, type Category } from "@/lib/categories";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const TYPE_FILTERS: Array<{ value: AppType | "ALL"; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "ANIME", label: "Anime" },
  { value: "MANGA", label: "Manga" },
  { value: "LIGHT_NOVEL", label: "Light Novel" },
];

export default function Discover() {
  const [filter, setFilter] = useState<AppType | "ALL">("ANIME");

  useEffect(() => {
    document.title = "Discover · Otaku Shelf";
    return () => {
      document.title = "Otaku Shelf";
    };
  }, []);

  const trending = useQuery({
    queryKey: ["discover", "trending", filter],
    queryFn: () => browseAniList(filter, "TRENDING_DESC", 18),
  });
  const latest = useQuery({
    queryKey: ["discover", "latest", filter],
    queryFn: () => browseAniList(filter, "START_DATE_DESC", 18),
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header
        className="border-b border-border"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 lg:py-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-3"
          >
            <ArrowLeft className="h-4 w-4" /> Back to library
          </Link>
          <h1 className="text-[clamp(1.5rem,4vw,2rem)] font-bold tracking-tight flex items-center gap-2">
            <Compass className="h-[1em] w-[1em] text-primary" />
            Discover
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Browse trending and the newest releases from AniList.
          </p>

          <div className="flex flex-wrap gap-2 mt-5">
            {TYPE_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                  filter === f.value
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:text-foreground",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-10">
        <Section
          icon={<Flame className="h-5 w-5 text-primary" />}
          title="Trending now"
          isLoading={trending.isLoading}
          isError={trending.isError}
          error={trending.error}
          items={trending.data ?? []}
        />
        <Section
          icon={<Clock className="h-5 w-5 text-primary" />}
          title="Latest releases"
          isLoading={latest.isLoading}
          isError={latest.isError}
          error={latest.error}
          items={latest.data ?? []}
        />
      </main>
    </div>
  );
}

function Section({
  icon,
  title,
  isLoading,
  isError,
  error,
  items,
}: {
  icon: React.ReactNode;
  title: string;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  items: AniListMedia[];
}) {
  return (
    <section>
      <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
        {icon} {title}
      </h2>
      {isLoading ? (
        <div className="grid gap-3 sm:gap-4 [grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(10rem,1fr))] lg:[grid-template-columns:repeat(auto-fill,minmax(11rem,1fr))]">
          {[...Array(12)].map((_, i) => (
            <Skeleton key={i} className="aspect-[2/3] w-full bg-card" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">
          Failed to load: {error instanceof Error ? error.message : "Unknown error"}
        </p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing to show.</p>
      ) : (
        <div className="grid gap-3 sm:gap-4 [grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(10rem,1fr))] lg:[grid-template-columns:repeat(auto-fill,minmax(11rem,1fr))]">
          {items.map((m) => (
            <DiscoverCard key={m.id} media={m} />
          ))}
        </div>
      )}
    </section>
  );
}

function DiscoverCard({ media }: { media: AniListMedia }) {
  const { data: entries = [] } = useEntries();
  const addEntry = useAddEntry();
  const [pending, setPending] = useState(false);

  const existing = useMemo(
    () => entries.find((e) => e.anilist_id === media.id),
    [entries, media.id],
  );
  const appType = detectAppType(media);
  const title = getDisplayTitle(media.title);

  async function add(category: Category) {
    setPending(true);
    try {
      await addEntry.mutateAsync({
        anilist_id: media.id,
        title,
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
      toast({ title: "Added to library", description: title });
    } catch (err) {
      toast({
        title: "Could not add",
        description: err instanceof Error ? err.message : "Failed",
        variant: "destructive",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="group relative rounded-xl overflow-hidden bg-card border border-border hover:border-primary/40 transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-card)]">
      <div className="aspect-[2/3] relative overflow-hidden bg-muted">
        {media.coverImage?.extraLarge || media.coverImage?.large ? (
          <img
            src={media.coverImage.extraLarge ?? media.coverImage.large ?? ""}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card to-transparent pointer-events-none" />
      </div>
      <div className="p-3 pb-2">
        <h3 className="text-sm font-semibold leading-tight truncate" title={title}>
          {title}
        </h3>
        <p className="text-xs text-muted-foreground mt-1 truncate">
          {TYPE_LABELS[appType]}
          {media.format && ` · ${formatLabel(media.format)}`}
          {media.startDate?.year && ` · ${media.startDate.year}`}
        </p>
        <div className="mt-2">
          {existing ? (
            <Link
              to={`/title/${existing.id}`}
              state={{ from: "/discover" }}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <Check className="h-3 w-3" /> In library
            </Link>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline" className="w-full h-7 text-xs" disabled={pending}>
                  {pending ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Plus className="h-3 w-3" />
                  )}
                  Add
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-popover">
                <DropdownMenuLabel>Add to</DropdownMenuLabel>
                {CATEGORIES.map((c) => (
                  <DropdownMenuItem key={c} onClick={() => add(c)}>
                    {categoryLabel(c, appType)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  );
}
