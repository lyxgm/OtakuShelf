import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  Tv,
  BookOpen,
  BookText,
  Compass,
  // Heart,
  LogOut,
  Search,
  X,
  Menu,
  Bell,
  Settings,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { SearchDialog } from "@/components/SearchDialog";
import { useProfile } from "@/hooks/useProfile";

interface NavItem {
  label: string;
  icon: typeof Home;
  to: string;
  match: (pathname: string, search: string) => boolean;
}

const NAV: NavItem[] = [
  { label: "Home", icon: Home, to: "/library", match: (p, s) => p === "/library" && !s },
  { label: "Anime", icon: Tv, to: "/library?type=ANIME", match: (_p, s) => new URLSearchParams(s).get("type") === "ANIME" },
  { label: "Manga", icon: BookOpen, to: "/library?type=MANGA", match: (_p, s) => new URLSearchParams(s).get("type") === "MANGA" },
  { label: "Light Novel", icon: BookText, to: "/library?type=LIGHT_NOVEL", match: (_p, s) => new URLSearchParams(s).get("type") === "LIGHT_NOVEL" },
  // { label: "Favorites", icon: Heart, to: "/library?tab=FAVORITES", match: (_p, s) => new URLSearchParams(s).get("tab") === "FAVORITES" },
  { label: "Discover", icon: Compass, to: "/discover", match: (p) => p.startsWith("/discover") },
  // { label: "Settings", icon: Settings, to: "/settings", match: (p) => p === "/settings" },
];

const SETTINGS_NAV: NavItem = {
  label: "Settings",
  icon: Settings,
  to: "/settings",
  match: (pathname) => pathname.startsWith("/settings"),
};

const BOTTOM_NAV: NavItem[] = [
  NAV[0], // Home
  NAV[1], // Anime
  NAV[2], // Manga
  NAV[3], // Light Novel
  SETTINGS_NAV,
];
const TYPE_LABELS_URL: Record<string, string> = {
  ANIME: "Anime",
  MANGA: "Manga",
  LIGHT_NOVEL: "Light Novel",
};

function getBreadcrumb(pathname: string, search: string): { home: string; page: string } {
  const params = new URLSearchParams(search);
  const type = params.get("type");
  const tab = params.get("tab");

  if (pathname === "/library") {
    if (type && TYPE_LABELS_URL[type]) return { home: "Home", page: TYPE_LABELS_URL[type] };
    // if (tab === "FAVORITES") return { home: "Home", page: "Favorites" };
    if (tab === "COMPLETED") return { home: "Home", page: "History" };
    return { home: "Home", page: "Dashboard" };
  }
  if (pathname === "/discover") return { home: "Home", page: "Discover" };
  if (pathname.startsWith("/title/")) return { home: "Home", page: "Title" };
  if (pathname.startsWith("/settings")) {
    const section = pathname.split("/")[2];

    switch (section) {
      case "account":
        return { home: "Settings", page: "Account" };
      case "preferences":
        return { home: "Settings", page: "Preferences" };
      case "notifications":
        return { home: "Settings", page: "Notifications" };
      case "privacy":
        return { home: "Settings", page: "Privacy" };
      case "data":
        return { home: "Settings", page: "Data & Sync" };
      case "billing":
        return { home: "Settings", page: "Billing" };
      default:
        return { home: "Settings", page: "Account" };
    }
}


return { home: "Home", page: "Page" };
}

interface AppLayoutProps {
  children: ReactNode;
  settingsSection?: string;
}

export function AppLayout({ children, settingsSection }: AppLayoutProps) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile(user?.id);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const isActive = (item: NavItem) => item.match(pathname, search);
  const displayName =
  profile?.username ||
  user?.email?.split("@")[0] ||
  "User";

  const initials = displayName.slice(0, 2).toUpperCase();

  const breadcrumb =
  pathname === "/settings"
    ? {
        home: "Settings",
        page:
          settingsSection
            ?.replace("-", " ")
            .replace(/\b\w/g, (c) => c.toUpperCase()) ?? "Account",
      }
    : getBreadcrumb(pathname, search);

  function handleSignOut() {
    signOut().then(() => navigate("/", { replace: true }));
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* ─── Desktop Sidebar ─────────────────────────────────── */}
      <aside className="hidden lg:flex w-[240px] flex-shrink-0 flex-col border-r border-border bg-sidebar-background/80">
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-border/60 px-5">
          <img src="/logo/icon-only.png" alt="" className="h-8 w-8 flex-shrink-0" />
          <span className="font-display text-lg font-bold leading-none tracking-tight">
            <span className="text-foreground">Otaku</span>
            <span className="text-primary">Shelf</span>
          </span>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3 scrollbar-hide">
          {NAV.map((item) => {
            const active = isActive(item);
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "h-[18px] w-[18px] flex-shrink-0 transition-colors",
                    active ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
                  )}
                />
                {item.label}
                {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}
              </Link>
            );
          })}
        </nav>

        {/* Settings link + User card */}
        <div className="border-t border-border/60 p-3">
          <Link
            to="/settings"
            className={cn(
              "mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
              pathname === "/settings"
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
            )}
          >
            <Settings className={cn("h-[18px] w-[18px]", pathname === "/settings" ? "text-primary" : "text-muted-foreground")} />
            Settings
          </Link>
          <div className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-secondary/40 transition-colors">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/80 to-accent/80 text-xs font-bold text-primary-foreground">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold capitalize leading-tight">{displayName}</p>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors mt-0.5"
              >
                <LogOut className="h-3 w-3" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* ─── Mobile Drawer ───────────────────────────────────── */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 flex w-[240px] flex-col border-r border-border bg-sidebar-background lg:hidden animate-fade-in">
            <div className="flex h-16 items-center justify-between border-b border-border/60 px-5">
              <div className="flex items-center gap-3">
                <img src="/logo/icon-only.png" alt="" className="h-8 w-8" />
                <span className="font-display text-lg font-bold">
                  <span className="text-foreground">Otaku</span>
                  <span className="text-primary">Shelf</span>
                </span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3">
              {NAV.map((item) => {
                const active = isActive(item);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                      active
                        ? "bg-primary/15 text-primary"
                        : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                    )}
                  >
                    <Icon className={cn("h-[18px] w-[18px]", active ? "text-primary" : "text-muted-foreground")} />
                    {item.label}
                  </Link>
                );
              })}
              <Link
                to="/settings"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  pathname === "/settings"
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                <Settings className={cn("h-[18px] w-[18px]", pathname === "/settings" ? "text-primary" : "text-muted-foreground")} />
                Settings
              </Link>
            </nav>
            <div className="border-t border-border/60 p-3">
              <div className="flex items-center gap-3 rounded-xl p-2.5">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/80 to-accent/80 text-xs font-bold text-primary-foreground">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold capitalize">{displayName}</p>
                  <button onClick={handleSignOut} className="text-xs text-muted-foreground hover:text-primary transition-colors">
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </>
      )}

      {/* ─── Main Content ─────────────────────────────────────── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-16 flex-shrink-0 items-center gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl sm:px-6">
          {/* Mobile hamburger */}
          {/* <button
            onClick={() => setMobileOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button> */}

          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-sm">
            <Link
            to={breadcrumb.home === "Settings" ? "/settings" : "/library"}
            className="font-medium text-primary transition-opacity hover:opacity-80"
            >
            {breadcrumb.home}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40" />
            <span className="font-medium text-muted-foreground">{breadcrumb.page}</span>
          </div>

          {/* Search bar */}
          <button
            onClick={() => setSearchOpen(true)}
            className="ml-auto flex w-full max-w-xs items-center gap-2 rounded-xl border border-border/50 bg-secondary/40 px-3 py-2 text-sm text-muted-foreground hover:bg-secondary/60 hover:border-primary/20 transition-all lg:max-w-sm"
          >
            <Search className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">Search titles...</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              aria-label="Notifications"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            >
              <Bell className="h-[18px] w-[18px]" />
            </button>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary/80 to-accent/80 text-xs font-bold text-primary-foreground">
              {initials}
            </div>
          </div>
        </header>

        {/* Scrollable page content */}
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          {children}
        </main>

        {/* ─── Mobile Bottom Nav ─────────────────────────────── */}
        <nav className="flex h-16 flex-shrink-0 items-center justify-around border-t border-border/60 bg-card/80 backdrop-blur-xl lg:hidden">
          {BOTTOM_NAV.map((item) => {
            const active = isActive(item);
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-2 text-[10px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className={cn("h-5 w-5", active && "text-primary")} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
