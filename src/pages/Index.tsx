import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, LayoutGrid, List as ListIcon, Heart, Sparkles, Compass, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { SearchDialog } from "@/components/SearchDialog";
import { EntryCard } from "@/components/EntryCard";
import { EntryRow } from "@/components/EntryRow";
import { FavoriteQuotes } from "@/components/FavoriteQuotes";
import { useEntries } from "@/hooks/useEntries";
import { useAuth } from "@/hooks/useAuth";
import {
  CATEGORIES,
  categoryColor,
  categoryLabel,
  TYPE_LABELS,
  type Category,
} from "@/lib/categories";
import type { AppType } from "@/lib/anilist";
import { cn } from "@/lib/utils";

type Tab = Category | "FAVORITES";
type ViewMode = "gallery" | "list";

const TYPE_FILTERS: Array<{ value: AppType | "ALL"; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "ANIME", label: "Anime" },
  { value: "MANGA", label: "Manga" },
  { value: "LIGHT_NOVEL", label: "Light Novel" },
];

const isTab = (value: string | null): value is Tab =>
  value === "CURRENT" ||
  value === "PLANNING" ||
  value === "COMPLETED" ||
  value === "DROPPED" ||
  value === "FAVORITES";

const isTypeFilter = (value: string | null): value is AppType | "ALL" =>
  value === "ALL" || value === "ANIME" || value === "MANGA" || value === "LIGHT_NOVEL";

const isViewMode = (value: string | null): value is ViewMode => value === "gallery" || value === "list";

const Index = () => {
  const { data: entries = [], isLoading } = useEntries();
  const { signOut } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchOpen, setSearchOpen] = useState(false);
  const tabParam = searchParams.get("tab");
  const viewParam = searchParams.get("view");
  const typeParam = searchParams.get("type");
  const tab: Tab = isTab(tabParam) ? tabParam : "CURRENT";
  const view: ViewMode = isViewMode(viewParam) ? viewParam : "gallery";
  const typeFilter: AppType | "ALL" = isTypeFilter(typeParam) ? typeParam : "ALL";

  function updateLibraryParams(next: Partial<{ tab: Tab; view: ViewMode; type: AppType | "ALL" }>) {
    const params = new URLSearchParams(searchParams);
    const nextTab = next.tab ?? tab;
    const nextView = next.view ?? view;
    const nextType = next.type ?? typeFilter;

    nextTab === "CURRENT" ? params.delete("tab") : params.set("tab", nextTab);
    nextView === "gallery" ? params.delete("view") : params.set("view", nextView);
    nextType === "ALL" ? params.delete("type") : params.set("type", nextType);

    setSearchParams(params, { replace: true });
  }

  const counts = useMemo(() => {
    const c: Record<Tab, number> = {
      CURRENT: 0,
      COMPLETED: 0,
      PLANNING: 0,
      DROPPED: 0,
      FAVORITES: 0,
    };
    entries.forEach((e) => {
      if (typeFilter !== "ALL" && e.type !== typeFilter) return;
      c[e.category as Category]++;
      if (e.is_favorite) c.FAVORITES++;
    });
    return c;
  }, [entries, typeFilter]);

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (typeFilter !== "ALL" && e.type !== typeFilter) return false;
      if (tab === "FAVORITES") return e.is_favorite;
      return e.category === tab;
    });
  }, [entries, tab, typeFilter]);

  const tabs: Array<{ value: Tab; label: string }> = [
    { value: "CURRENT", label: categoryLabel("CURRENT", typeFilter) },
    { value: "PLANNING", label: categoryLabel("PLANNING", typeFilter) },
    { value: "COMPLETED", label: categoryLabel("COMPLETED", typeFilter) },
    { value: "DROPPED", label: categoryLabel("DROPPED", typeFilter) },
    { value: "FAVORITES", label: "Favorites" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero header */}
      <header
        className="border-b border-border"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 lg:py-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-[clamp(1.5rem,4vw,2rem)] font-bold tracking-tight flex items-center gap-2">
                <Sparkles className="h-[1em] w-[1em] text-primary" />
                Otaku Shelf
              </h1>
              <FavoriteQuotes />
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto flex-shrink-0">
              <Link to="/discover">
                <Button size="sm" variant="outline" className="border-border sm:h-10 sm:px-4">
                  <Compass className="h-4 w-4" />
                  <span>Discover</span>
                </Button>
              </Link>
              <Button
                size="sm"
                variant="ghost"
                className="sm:h-10 sm:px-4"
                onClick={() => signOut()}
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </div>
          </div>

          {/* Search input alt for desktop wide */}
          <button
            onClick={() => setSearchOpen(true)}
            className="mt-4 sm:mt-5 w-full max-w-2xl flex items-center gap-2 text-left text-sm text-muted-foreground bg-secondary/60 backdrop-blur border border-border rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 hover:bg-secondary transition-colors"
          >
            <Search className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">Search AniList for a title...</span>
          </button>
        </div>
      </header>

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-8">
        {/* Type filter */}
        <div className="flex flex-wrap gap-2 mb-4">
          {TYPE_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => updateLibraryParams({ type: f.value })}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                typeFilter === f.value
                  ? "bg-foreground text-background border-foreground"
                  : "bg-card text-muted-foreground border-border hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Tabs + view toggle */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-6">
          <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {tabs.map((t) => {
              const isActive = tab === t.value;
              const isFav = t.value === "FAVORITES";
              const count = counts[t.value];
              return (
                <button
                  key={t.value}
                  onClick={() => updateLibraryParams({ tab: t.value })}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition-all",
                    isActive
                      ? "bg-primary text-primary-foreground border-primary shadow-[var(--shadow-elegant)]"
                      : "bg-card border-border text-muted-foreground hover:text-foreground",
                  )}
                >
                  {isFav ? (
                    <Heart
                      className={cn(
                        "h-3 w-3",
                        isActive
                          ? "fill-current"
                          : "fill-[hsl(var(--favorite))] text-[hsl(var(--favorite))]",
                      )}
                    />
                  ) : (
                    !isActive && (
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: categoryColor(t.value as Category) }}
                      />
                    )
                  )}
                  <span>{t.label}</span>
                  <span
                    className={cn(
                      "ml-0.5 text-[10px] px-1.5 py-0 rounded-full",
                      isActive ? "bg-primary-foreground/20" : "bg-muted",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1 bg-card border border-border rounded-lg p-1 self-start sm:self-auto">
            <button
              onClick={() => updateLibraryParams({ view: "gallery" })}
              aria-label="Gallery view"
              className={cn(
                "p-1.5 rounded-md transition-colors",
                view === "gallery"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => updateLibraryParams({ view: "list" })}
              aria-label="List view"
              className={cn(
                "p-1.5 rounded-md transition-colors",
                view === "list"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <ListIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div
            className={
              view === "gallery"
                ? "grid gap-3 sm:gap-4 [grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(10rem,1fr))] lg:[grid-template-columns:repeat(auto-fill,minmax(11rem,1fr))]"
                : "space-y-2"
            }
          >
            {[...Array(view === "gallery" ? 12 : 6)].map((_, i) => (
              <Skeleton
                key={i}
                className={view === "gallery" ? "aspect-[2/3] w-full bg-card" : "h-24 w-full bg-card"}
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState tab={tab} typeFilter={typeFilter} onSearch={() => setSearchOpen(true)} />
        ) : view === "gallery" ? (
          <div className="grid gap-3 sm:gap-4 [grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(10rem,1fr))] lg:[grid-template-columns:repeat(auto-fill,minmax(11rem,1fr))]">
            {filtered.map((e) => (
              <EntryCard key={e.id} entry={e} />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((e) => (
              <EntryRow key={e.id} entry={e} />
            ))}
          </div>
        )}
      </main>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
};

function EmptyState({
  tab,
  typeFilter,
  onSearch,
}: {
  tab: Tab;
  typeFilter: AppType | "ALL";
  onSearch: () => void;
}) {
  const label =
    tab === "FAVORITES"
      ? "No favorites yet"
      : `Nothing in ${categoryLabel(tab as Category, typeFilter)} yet`;
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 rounded-full bg-card border border-border flex items-center justify-center mb-4">
        {tab === "FAVORITES" ? (
          <Heart className="h-8 w-8 text-[hsl(var(--favorite))]" />
        ) : (
          <Sparkles className="h-8 w-8 text-primary" />
        )}
      </div>
      <h2 className="text-lg font-semibold">{label}</h2>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm">
        {tab === "FAVORITES"
          ? "Tap the heart on any title to mark it as a favorite."
          : `Search AniList${typeFilter !== "ALL" ? ` for ${TYPE_LABELS[typeFilter]}` : ""} and add a title to get started.`}
      </p>
      <Button onClick={onSearch} className="mt-5">
        <Search className="h-4 w-4" />
        Search AniList
      </Button>
    </div>
  );
}

export default Index;
