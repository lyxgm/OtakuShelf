import { useMemo, useRef, useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  LayoutGrid,
  List as ListIcon,
  Heart,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Plus,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Tv,
  BookText,
  Eye,
  CheckCircle2,
  CalendarClock,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { HeroRecommendation } from "@/components/HeroRecommendation";
import { EntryCard } from "@/components/EntryCard";
import { EntryRow } from "@/components/EntryRow";
import { FavoriteQuotes } from "@/components/FavoriteQuotes";
import { AppLayout } from "@/components/AppLayout";
import { useEntries } from "@/hooks/useEntries";
import { useAuth } from "@/hooks/useAuth";
import {
  CATEGORIES,
  categoryColor,
  categoryLabel,
  TYPE_FILTERS,
  TYPE_LABELS,
  type Category,
} from "@/lib/categories";
import type { AppType } from "@/lib/anilist";
import { cn } from "@/lib/utils";
import { useProfile } from "@/hooks/useProfile";

type Tab = Category | "FAVORITES";
type ViewMode = "gallery" | "list";

const isTab = (value: string | null): value is Tab =>
  value === "CURRENT" || value === "PLANNING" || value === "COMPLETED" || value === "DROPPED" || value === "FAVORITES";

const isTypeFilter = (value: string | null): value is AppType | "ALL" =>
  value === "ALL" || value === "ANIME" || value === "MANGA" || value === "LIGHT_NOVEL";

const isViewMode = (value: string | null): value is ViewMode => value === "gallery" || value === "list";

const TAB_ICONS: Record<Tab, typeof Eye> = {
  CURRENT: Eye,
  COMPLETED: CheckCircle2,
  PLANNING: CalendarClock,
  DROPPED: XCircle,
  FAVORITES: Heart,
};

const Index = () => {
  const { data: entries = [], isLoading } = useEntries();
  const { user } = useAuth();
  const { data: profile } = useProfile(user?.id);
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const viewParam = searchParams.get("view");
  const typeParam = searchParams.get("type");
  const tab: Tab = isTab(tabParam) ? tabParam : "CURRENT";
  const view: ViewMode = isViewMode(viewParam) ? viewParam : "gallery";
  const typeFilter: AppType | "ALL" = isTypeFilter(typeParam) ? typeParam : "ALL";
  const displayName =
  profile?.username ||
  user?.email?.split("@")[0] ||
  "User";

  function updateLibraryParams(next: Partial<{ tab: Tab; view: ViewMode; type: AppType | "ALL" }>) {
    const params = new URLSearchParams(searchParams);
    const nextTab = next.tab ?? tab;
    const nextView = next.view ?? view;
    const nextType = next.type ?? typeFilter;
    if (nextTab === "CURRENT") params.delete("tab"); else params.set("tab", nextTab);
    if (nextView === "gallery") params.delete("view"); else params.set("view", nextView);
    if (nextType === "ALL") params.delete("type"); else params.set("type", nextType);
    setSearchParams(params, { replace: true });
  }

  const counts = useMemo(() => {
    const c: Record<Tab, number> = { CURRENT: 0, COMPLETED: 0, PLANNING: 0, DROPPED: 0, FAVORITES: 0 };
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

  const stats = useMemo(() => {
    const byType: Record<AppType, number> = { ANIME: 0, MANGA: 0, LIGHT_NOVEL: 0 };
    entries.forEach((e) => { byType[e.type]++; });
    return {
      total: entries.length,
      watching: entries.filter((e) => e.category === "CURRENT" && e.type === "ANIME").length,
      reading: entries.filter((e) => e.category === "CURRENT" && (e.type === "MANGA" || e.type === "LIGHT_NOVEL")).length,
      completed: entries.filter((e) => e.category === "COMPLETED").length,
      planning: entries.filter((e) => e.category === "PLANNING").length,
      dropped: entries.filter((e) => e.category === "DROPPED").length,
      favorites: entries.filter((e) => e.is_favorite).length,
      anime: byType.ANIME,
      manga: byType.MANGA,
      novel: byType.LIGHT_NOVEL,
    };
  }, [entries]);

  const continueItems = useMemo(
    () => entries.filter((e) => e.category === "CURRENT").slice(0, 10),
    [entries],
  );

  const isHomeDashboard =
    tab === "CURRENT" &&
    typeFilter === "ALL";

  const topGenres = useMemo(() => {
    const genreCount = new Map<string, number>();
    entries.forEach((e) => {
      (e.genres ?? []).forEach((g) => {
        genreCount.set(g, (genreCount.get(g) ?? 0) + 1);
      });
    });
    return [...genreCount.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [entries]);

  const activity = useMemo(() => entries.slice(0, 6), [entries]);

  const tabs: Array<{ value: Tab; label: string; icon: typeof Eye }> = [
    { value: "CURRENT", label: categoryLabel("CURRENT", typeFilter), icon: TAB_ICONS.CURRENT },
    { value: "COMPLETED", label: categoryLabel("COMPLETED", typeFilter), icon: TAB_ICONS.COMPLETED },
    { value: "PLANNING", label: categoryLabel("PLANNING", typeFilter), icon: TAB_ICONS.PLANNING },
    { value: "DROPPED", label: categoryLabel("DROPPED", typeFilter), icon: TAB_ICONS.DROPPED },
    { value: "FAVORITES", label: "Favorites", icon: TAB_ICONS.FAVORITES },
  ];

  const firstName = profile?.username || user?.email?.split("@")[0] || "Collector";

  const donutSegments = [
    { label: "Watching", value: stats.watching, color: "hsl(var(--status-current))" },
    { label: "Reading", value: stats.reading, color: "hsl(var(--status-planning))" },
    { label: "Completed", value: stats.completed, color: "hsl(var(--status-completed))" },
    { label: "Planning", value: stats.planning, color: "hsl(var(--status-planning))" },
    { label: "Dropped", value: stats.dropped, color: "hsl(var(--status-dropped))" },
    { label: "Favorites", value: stats.favorites, color: "hsl(var(--status-favorites))" },
  ].filter((s) => s.value > 0);

  const donutTotal = donutSegments.reduce((a, b) => a + b.value, 0);

  const TYPE_ICONS: Record<AppType, typeof Tv> = {
    ANIME: Tv,
    MANGA: BookOpen,
    LIGHT_NOVEL: BookText,
  };

  const continueRef = useRef<HTMLDivElement>(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateContinueButtons = () => {
    const el = continueRef.current;
    if (!el) return;

    setCanScrollLeft(el.scrollLeft > 5);
    setCanScrollRight(
      el.scrollLeft + el.clientWidth < el.scrollWidth - 5
    );
  };

  useEffect(() => {
    updateContinueButtons();
  }, [continueItems]);

  const scrollContinue = (direction: "left" | "right") => {
    const el = continueRef.current;
    if (!el) return;

    el.scrollBy({
      left: direction === "right" ? el.clientWidth * 0.9 : -el.clientWidth * 0.9,
      behavior: "smooth",
    });

    requestAnimationFrame(() => {
      setTimeout(updateContinueButtons, 300);
    });
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]">
          {/* ── Main column ──────────────────────────────────── */}
          <div className="min-w-0">
            {/* Dashboard Hero */}
            {isHomeDashboard && (
              <>
                <HeroRecommendation
                  entries={entries}
                  firstName={firstName}
                />

                {/* Mobile Greeting */}
                <div className="lg:hidden">
                  <p className="text-sm text-muted-foreground">
                    {new Date().toLocaleDateString(undefined, {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>

                  <h1 className="mt-1 font-display text-2xl font-bold tracking-tight">
                    Welcome back,{" "}
                    <span className="capitalize text-primary">
                      {firstName}
                    </span>
                  </h1>

                  <div className="mt-3">
                    <FavoriteQuotes />
                  </div>
                </div>
              </>
            )}

            {/* Stats row -- Try to just show in Home */}
            {isHomeDashboard && (
              <div className="mt-6 grid grid-cols-2 gap-3 md:hidden">
                <StatCard
                  icon={<Eye className="h-5 w-5" />}
                  label="Watching"
                  value={stats.watching}
                  subtitle="continue watching"
                  color="hsl(var(--status-current))"
                />

                <StatCard
                  icon={<BookOpen className="h-5 w-5" />}
                  label="Reading"
                  value={stats.reading}
                  subtitle="continue reading"
                  color="hsl(var(--status-planning))"
                />

                <StatCard
                  icon={<CheckCircle2 className="h-5 w-5" />}
                  label="Completed"
                  value={stats.completed}
                  subtitle="finished"
                  color="hsl(var(--status-completed))"
                />

                <StatCard
                  icon={<CalendarClock className="h-5 w-5" />}
                  label="Planning"
                  value={stats.planning}
                  subtitle="up next"
                  color="hsl(var(--status-dropped))"
                />
              </div>
            )}

            {/* Continue shelf -- Try to just show in Home */}
            {isHomeDashboard && continueItems.length > 0 && (
              <section className="mt-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Continue where you left off
                  </h2>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => scrollContinue("left")}
                      disabled={!canScrollLeft}
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full border transition",
                        canScrollLeft
                          ? "border-border hover:border-primary hover:bg-card"
                          : "cursor-default opacity-30"
                      )}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => scrollContinue("right")}
                      disabled={!canScrollRight}
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full border transition",
                        canScrollRight
                          ? "border-border hover:border-primary hover:bg-card"
                          : "cursor-default opacity-30"
                      )}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div
                  ref={continueRef}
                  onScroll={updateContinueButtons}
                  className="-mx-4 flex gap-3 overflow-x-auto scroll-smooth px-4 pb-2 scrollbar-hide sm:mx-0 sm:px-0"
                >
                  {continueItems.map((e) => (
                    <Link
                      key={e.id}
                      to={`/title/${e.id}`}
                      state={{ from: "/library" }}
                      className="group w-28 flex-shrink-0 sm:w-32"
                    >
                      <div className="relative aspect-[2/3] overflow-hidden rounded-lg border border-border bg-card transition-all group-hover:-translate-y-1 group-hover:border-primary/40 group-hover:shadow-[var(--shadow-card)]">
                        {e.cover_image ? (
                          <img src={e.cover_image} alt={e.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        ) : (
                          <div className="h-full w-full bg-gradient-to-br from-primary/30 to-accent/30" />
                        )}
                        <div className="absolute left-2 top-2 h-2 w-2 rounded-full ring-2 ring-background" style={{ backgroundColor: categoryColor(e.category) }} />
                        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card to-transparent" />
                      </div>
                      <p className="mt-2 truncate text-xs font-medium">{e.title}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{TYPE_LABELS[e.type]}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Library section */}
            {!isHomeDashboard && (
              <section className={cn("border-t border-border", isHomeDashboard ? "mt-6 pt-4" : "mt-4 pt-4")}>
                <div className="mb-3 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="font-display text-lg font-semibold">Your library</h2>
                    <p className="mt-0.5 text-sm text-muted-foreground">{stats.total} titles across anime, manga, and light novels.</p>
                  </div>
                  {/* <div className="flex flex-wrap gap-2">
                    {TYPE_FILTERS.map((f) => {
                      const Icon = f.value !== "ALL" ? TYPE_ICONS[f.value as AppType] : null;
                      return (
                        <button
                          key={f.value}
                          onClick={() => updateLibraryParams({ type: f.value })}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all",
                            typeFilter === f.value
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/30",
                          )}
                        >
                          {Icon && <Icon className="h-3.5 w-3.5" />}
                          {f.label}
                        </button>
                      );
                    })}
                  </div> */}
                </div>

                {/* Tabs + view toggle */}
                <div className="mb-4 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex flex-1 gap-2 overflow-x-auto scrollbar-hide">
                    {tabs.map((t) => {
                      const isActive = tab === t.value;
                      const Icon = t.icon;
                      const count = counts[t.value];
                      return (
                        <button
                          key={t.value}
                          onClick={() => updateLibraryParams({ tab: t.value })}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all",
                            isActive
                              ? "gap-2 px-4 py-1.5 border-primary bg-primary text-primary-foreground"
                              : "h-9 w-9 border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground"
                          )}
                        >
                          {isActive ? (
                            <>
                              <Icon className="h-4 w-4" />
                              <span>{t.label}</span>
                              <span className="rounded-full bg-primary-foreground/20 px-1.5 text-[10px]">
                                {count}
                              </span>
                            </>
                          ) : (
                            <Icon className="h-4 w-4" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex shrink-0 items-center rounded-lg border border-border bg-card p-1">
                    <button
                      onClick={() => updateLibraryParams({ view: "gallery" })}
                      aria-label="Gallery view"
                      className={cn("rounded-md p-1.5 transition-colors", view === "gallery" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => updateLibraryParams({ view: "list" })}
                      aria-label="List view"
                      className={cn("rounded-md p-1.5 transition-colors", view === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
                    >
                      <ListIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                {isLoading ? (
                  <div className={view === "gallery" ? "grid gap-2 sm:gap-3 [grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(10rem,1fr))] lg:[grid-template-columns:repeat(auto-fill,minmax(128px,128px))]" : "space-y-2"}>
                    {[...Array(view === "gallery" ? 12 : 6)].map((_, i) => (
                      <Skeleton key={i} className={view === "gallery" ? "aspect-[2/3] w-full bg-card rounded-lg" : "h-24 w-full bg-card rounded-lg"} />
                    ))}
                  </div>
                ) : filtered.length === 0 ? (
                  <EmptyState tab={tab} typeFilter={typeFilter} />
                ) : view === "gallery" ? (
                  <div className="grid gap-2 sm:gap-3 [grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(10rem,1fr))] lg:[grid-template-columns:repeat(auto-fill,minmax(128px,128px))]">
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
              </section>
            )}
          </div>
              
          {/* ── Right sidebar ─────────────────────────────────── */}
          <aside className="hidden flex-col gap-5 xl:flex">
            {/* Library donut chart */}
            <div className="rounded-xl border border-border bg-card/60 p-5">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Your Library
              </h3>
              {donutTotal > 0 ? (
                <div className="mt-4 flex items-center gap-5">
                  <DonutChart segments={donutSegments} total={donutTotal} />
                  <div className="flex flex-col gap-2 text-sm">
                    {donutSegments.map((s) => (
                      <div key={s.label} className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                        <span className="text-muted-foreground">{s.label}</span>
                        <span className="ml-auto font-medium tabular-nums">{s.value}</span>
                      </div>
                    ))}
                    <div className="flex items-center gap-2 pt-1 border-t border-border mt-1">
                      <span className="text-muted-foreground text-xs">Total</span>
                      <span className="ml-auto font-bold tabular-nums text-primary">{donutTotal}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">Add titles to see your stats.</p>
              )}
            </div>

            {/* Top genres */}
            {topGenres.length > 0 && (
              <div className="rounded-xl border border-border bg-card/60 p-5">
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Top Genres
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {topGenres.map(([genre, count]) => (
                    <span
                      key={genre}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/50 px-2.5 py-1 text-xs font-medium"
                    >
                      {genre}
                      <span className="text-muted-foreground">{count}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Activity feed */}
            <div className="rounded-xl border border-border bg-card/60 p-5">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Recent Activity
              </h3>
              <div className="mt-4 space-y-3">
                {activity.length > 0 ? (
                  activity.map((e) => (
                    <Link
                      key={e.id}
                      to={`/title/${e.id}`}
                      state={{ from: "/library" }}
                      className="flex items-center gap-3 group"
                    >
                      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-border" style={{ backgroundColor: `${categoryColor(e.category)}15` }}>
                        <Plus className="h-4 w-4" style={{ color: categoryColor(e.category) }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium group-hover:text-primary transition-colors">
                          {e.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Added to {categoryLabel(e.category, e.type)}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 flex-shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No activity yet.</p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

    </AppLayout>
  );
};

function StatCard({ icon, label, value, subtitle, color }: { icon: React.ReactNode; label: string; value: number; subtitle: string; color: string }) {
  return (
      <div className="rounded-xl border border-border bg-card/60 p-3 sm:p-4 transition-all hover:border-primary/20">      <div className="flex items-center gap-2 mb-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: `${color}18` }}>
          <div style={{ color }}>{icon}</div>
        </div>
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
      </div>
      <p className="font-display text-xl sm:text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
    </div>
  );
}

function EmptyState({ tab, typeFilter }: { tab: Tab; typeFilter: AppType | "ALL" }) {
  const label = tab === "FAVORITES" ? "No favorites yet" : `Nothing in ${categoryLabel(tab as Category, typeFilter)} yet`;
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-border bg-card">
        {tab === "FAVORITES" ? <Heart className="h-7 w-7 text-[hsl(var(--favorite))]" /> : <Sparkles className="h-7 w-7 text-primary" />}
      </div>
      <h2 className="font-display text-base font-semibold">{label}</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {tab === "FAVORITES"
          ? "Tap the heart on any title to mark it as a favorite."
          : `Use the search bar above${typeFilter !== "ALL" ? ` to find ${TYPE_LABELS[typeFilter]}` : ""} and add a title to get started.`}
      </p>
    </div>
  );
}

function DonutChart({
  segments,
  total,
}: {
  segments: Array<{ label: string; value: number; color: string }>;
  total: number;
}) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="relative h-28 w-28 flex-shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="hsl(var(--secondary))" strokeWidth="10" />
        {segments.map((s) => {
          const dash = (s.value / total) * circumference;
          const circle = (
            <circle
              key={s.label}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={s.color}
              strokeWidth="10"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="round"
            />
          );
          offset += dash;
          return circle;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-xl font-bold tabular-nums">{total}</span>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Titles</span>
      </div>
    </div>
  );
}

export default Index;
