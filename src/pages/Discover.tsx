import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus, Check, Flame, Clock, Sparkles } from "lucide-react";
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
import { CATEGORIES, categoryLabel, TYPE_FILTERS, TYPE_LABELS, type Category } from "@/lib/categories";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppLayout } from "@/components/AppLayout";

export default function Discover() {
  const [filter, setFilter] = useState<AppType | "ALL">("ANIME");

  useEffect(() => {
    document.title = "Discover · OtakuShelf";
    return () => {
      document.title = "OtakuShelf";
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
    <AppLayout>
      <div className="relative border-b border-border" style={{ background: "var(--gradient-hero)" }}>
        <div className="relative mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              {/* <div className="inline-flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary backdrop-blur">
                <Sparkles className="h-3 w-3" />
                Powered by AniList
              </div> */}
              <h1 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Discover
              </h1>
              <p className="mt-2 max-w-lg text-sm text-muted-foreground sm:text-base">
                Browse trending series and the newest releases. Add anything to your shelf in one tap.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {TYPE_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "rounded-lg border px-4 py-2 text-sm font-medium transition-all",
                  filter === f.value
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card/60 text-muted-foreground hover:text-foreground hover:border-primary/30",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] space-y-12 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Section
          icon={<Flame className="h-5 w-5 text-primary" />}
          title="Trending now"
          subtitle="What everyone's talking about right now"
          isLoading={trending.isLoading}
          isError={trending.isError}
          error={trending.error}
          items={trending.data ?? []}
        />
        <Section
          icon={<Clock className="h-5 w-5 text-primary" />}
          title="Latest releases"
          subtitle="Fresh out this season"
          isLoading={latest.isLoading}
          isError={latest.isError}
          error={latest.error}
          items={latest.data ?? []}
        />
      </div>

    </AppLayout>
  );
}

function Section({
  icon,
  title,
  subtitle,
  isLoading,
  isError,
  error,
  items,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  items: AniListMedia[];
}) {
  return (
    <section>
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight">
            {icon} {title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      {isLoading ? (
        <div className="grid gap-3 sm:gap-4 [grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(10rem,1fr))] lg:[grid-template-columns:repeat(auto-fill,minmax(128px,128px))]">
          {[...Array(12)].map((_, i) => (
            <Skeleton key={i} className="aspect-[2/3] w-full bg-card rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-5 py-4 text-sm text-destructive">
          Failed to load: {error instanceof Error ? error.message : "Unknown error"}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-border bg-card/40 px-5 py-12 text-center text-sm text-muted-foreground">
          Nothing to show right now.
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4 [grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(10rem,1fr))] lg:[grid-template-columns:repeat(auto-fill,minmax(128px,128px))]">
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

  const existing = entries.find((e) => e.anilist_id === media.id);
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
    <div className="group relative overflow-hidden rounded-xl border border-border/50 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[var(--shadow-card)]">
      <div className="relative aspect-[2/3] overflow-hidden bg-muted">
        {media.coverImage?.extraLarge || media.coverImage?.large ? (
          <img
            src={media.coverImage.extraLarge ?? media.coverImage.large ?? ""}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-primary/30 to-accent/30" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card to-transparent" />
        <div className="absolute right-2 top-2 rounded-lg bg-background/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground backdrop-blur">
          {TYPE_LABELS[appType]}
        </div>
      </div>
      <div className="p-3 pb-2.5">
        <h3 className="truncate text-sm font-semibold leading-tight" title={title}>
          {title}
        </h3>
        <p className="mt-1 truncate text-xs text-muted-foreground">
          {media.format && formatLabel(media.format)}
          {media.startDate?.year && ` · ${media.startDate.year}`}
        </p>
        <div className="mt-2.5">
          {existing ? (
            <span className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-status-completed/30 bg-status-completed/10 py-1.5 text-xs font-medium text-[hsl(var(--status-completed))]">
              <Check className="h-3 w-3" /> In library
            </span>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline" className="h-8 w-full text-xs rounded-xl" disabled={pending}>
                  {pending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
                  Add
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-popover rounded-xl">
                <DropdownMenuLabel>Add to</DropdownMenuLabel>
                {CATEGORIES.map((c) => (
                  <DropdownMenuItem key={c} onClick={() => add(c)} className="rounded-lg">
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
