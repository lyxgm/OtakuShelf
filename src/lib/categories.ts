import type { AppType } from "./anilist";

export type Category = "CURRENT" | "COMPLETED" | "PLANNING" | "DROPPED";

export const CATEGORIES: Category[] = ["CURRENT", "PLANNING", "COMPLETED", "DROPPED"];

export function categoryLabel(category: Category, type: AppType | "ALL" = "ALL"): string {
  const isReading = type === "MANGA" || type === "LIGHT_NOVEL";
  switch (category) {
    case "CURRENT":
      if (type === "ALL") return "Watching / Reading";
      return isReading ? "Reading" : "Watching";
    case "COMPLETED":
      if (type === "ALL") return "Completed";
      return isReading ? "Read" : "Watched";
    case "PLANNING":
      if (type === "ALL") return "Plan to Watch / Read";
      return isReading ? "Plan to Read" : "Plan to Watch";
    case "DROPPED":
      return "Dropped";
  }
}

export function shortCategoryLabel(category: Category): string {
  switch (category) {
    case "CURRENT":
      return "In Progress";
    case "COMPLETED":
      return "Completed";
    case "PLANNING":
      return "Planned";
    case "DROPPED":
      return "Dropped";
  }
}

export function categoryColor(category: Category): string {
  switch (category) {
    case "CURRENT":
      return "hsl(var(--status-current))";
    case "COMPLETED":
      return "hsl(var(--status-completed))";
    case "PLANNING":
      return "hsl(var(--status-planning))";
    case "DROPPED":
      return "hsl(var(--status-dropped))";
  }
}

export const TYPE_LABELS: Record<AppType, string> = {
  ANIME: "Anime",
  MANGA: "Manga",
  LIGHT_NOVEL: "Light Novel",
};

export const TYPE_FILTERS: Array<{ value: AppType | "ALL"; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "ANIME", label: "Anime" },
  { value: "MANGA", label: "Manga" },
  { value: "LIGHT_NOVEL", label: "Light Novel" },
];