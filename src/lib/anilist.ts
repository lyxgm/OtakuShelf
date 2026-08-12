// AniList GraphQL API client — public endpoint, no auth required
const ANILIST_URL = "https://graphql.anilist.co";

export type AniListMediaType = "ANIME" | "MANGA";
export type AppType = "ANIME" | "MANGA" | "LIGHT_NOVEL";

export interface AniListMedia {
  id: number;
  title: { romaji: string | null; english: string | null; native: string | null };
  description: string | null;
  type: AniListMediaType;
  format: string | null;
  status: string | null;
  season: string | null;
  seasonYear: number | null;
  startDate: { year: number | null };
  episodes: number | null;
  chapters: number | null;
  volumes: number | null;
  duration: number | null;
  genres: string[];
  coverImage: { large: string | null; extraLarge: string | null };
  bannerImage: string | null;
}

const SEARCH_QUERY = `
  query ($search: String, $type: MediaType, $format: MediaFormat, $perPage: Int) {
    Page(perPage: $perPage) {
      media(search: $search, type: $type, format: $format, sort: SEARCH_MATCH) {
        id
        title { romaji english native }
        description(asHtml: false)
        type
        format
        status
        season
        seasonYear
        startDate { year }
        episodes
        chapters
        volumes
        duration
        genres
        coverImage { large extraLarge }
        bannerImage
      }
    }
  }
`;

const BY_ID_QUERY = `
  query ($id: Int) {
    Media(id: $id) {
      id
      title { romaji english native }
      description(asHtml: false)
      type
      format
      status
      season
      seasonYear
      startDate { year }
      episodes
      chapters
      volumes
      duration
      genres
      coverImage { large extraLarge }
      bannerImage
    }
  }
`;

async function gql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`AniList API error ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0]?.message ?? "AniList GraphQL error");
  return json.data as T;
}

export async function searchAniList(
  search: string,
  appType: AppType | "ALL",
  perPage = 20,
): Promise<AniListMedia[]> {
  if (!search.trim()) return [];
  const variables: Record<string, unknown> = { search, perPage };
  if (appType === "ANIME") variables.type = "ANIME";
  else if (appType === "MANGA") {
    variables.type = "MANGA";
  } else if (appType === "LIGHT_NOVEL") {
    variables.type = "MANGA";
    variables.format = "NOVEL";
  }
  const data = await gql<{ Page: { media: AniListMedia[] } }>(SEARCH_QUERY, variables);
  let media = data.Page.media;
  // For LIGHT_NOVEL we also force-filter just in case
  if (appType === "LIGHT_NOVEL") media = media.filter((m) => m.format === "NOVEL");
  return media;
}

const BROWSE_QUERY = `
  query ($type: MediaType, $format: MediaFormat, $sort: [MediaSort], $perPage: Int) {
    Page(perPage: $perPage) {
      media(type: $type, format: $format, sort: $sort, isAdult: false) {
        id
        title { romaji english native }
        description(asHtml: false)
        type
        format
        status
        season
        seasonYear
        startDate { year }
        episodes
        chapters
        volumes
        duration
        genres
        coverImage { large extraLarge }
        bannerImage
      }
    }
  }
`;

export async function browseAniList(
  appType: AppType | "ALL",
  sort: "TRENDING_DESC" | "UPDATED_AT_DESC" | "START_DATE_DESC",
  perPage = 24,
): Promise<AniListMedia[]> {
  const variables: Record<string, unknown> = { perPage, sort: [sort] };
  if (appType === "ANIME") variables.type = "ANIME";
  else if (appType === "MANGA") variables.type = "MANGA";
  else if (appType === "LIGHT_NOVEL") {
    variables.type = "MANGA";
    variables.format = "NOVEL";
  }
  const data = await gql<{ Page: { media: AniListMedia[] } }>(BROWSE_QUERY, variables);
  let media = data.Page.media;
  if (appType === "LIGHT_NOVEL") media = media.filter((m) => m.format === "NOVEL");
  return media;
}

export async function fetchAniListById(id: number): Promise<AniListMedia> {
  const data = await gql<{ Media: AniListMedia }>(BY_ID_QUERY, { id });
  return data.Media;
}

export function getDisplayTitle(t: AniListMedia["title"]): string {
  return t.english || t.romaji || t.native || "Untitled";
}

export function detectAppType(media: AniListMedia): AppType {
  if (media.type === "ANIME") return "ANIME";
  if (media.format === "NOVEL") return "LIGHT_NOVEL";
  return "MANGA";
}

export function mapStatus(status: string | null): string {
  switch (status) {
    case "RELEASING":
      return "Ongoing";
    case "FINISHED":
      return "Completed";
    case "CANCELLED":
      return "Discontinued";
    case "HIATUS":
      return "Hiatus";
    case "NOT_YET_RELEASED":
      return "Upcoming";
    default:
      return "Unknown";
  }
}

export function stripHtml(html: string | null): string {
  if (!html) return "";
  return html.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").trim();
}

export function formatLabel(format: string | null): string {
  if (!format) return "";
  return format
    .split("_")
    .map((p) => p.charAt(0) + p.slice(1).toLowerCase())
    .join(" ");
}