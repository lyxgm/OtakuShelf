// Fetch character quotes for an anime/manga/LN title.
// Source: Animechan (anime only). For manga/light novels, returns an empty
// list so the UI can show a graceful "no quotes yet" state instead of erroring.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface QuoteOut {
  quote: string;
  character_name: string | null;
  source: "animechan";
}

async function fetchAnimechan(title: string): Promise<QuoteOut[]> {
  try {
    const url = `https://animechan.io/api/v1/quotes/search?anime=${encodeURIComponent(title)}`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return [];
    const json: unknown = await res.json();
    const list: Array<{ content?: string; quote?: string; character?: { name?: string } | string }> =
      Array.isArray((json as { data?: unknown })?.data)
        ? (json as { data: typeof list }).data
        : Array.isArray(json)
          ? (json as typeof list)
          : [];
    return list
      .slice(0, 5)
      .map((q) => ({
        quote: String(q.content ?? q.quote ?? "").trim(),
        character_name:
          typeof q.character === "string" ? q.character : q.character?.name ?? null,
        source: "animechan" as const,
      }))
      .filter((q) => q.quote.length > 0);
  } catch (e) {
    console.log("Animechan failed:", e);
    return [];
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  try {
    // --- Require an authenticated caller ---
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!token) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false },
    });
    const { data: userData, error: userErr } = await authClient.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const title = typeof body?.title === "string" ? body.title.trim().slice(0, 200) : "";
    const type = typeof body?.type === "string" ? body.type.trim().slice(0, 32) : "ANIME";
    const anilistIdRaw = Number(body?.anilist_id);
    const anilist_id = Number.isInteger(anilistIdRaw) && anilistIdRaw > 0 ? anilistIdRaw : null;

    if (!title || !anilist_id) {
      return new Response(JSON.stringify({ error: "title and anilist_id are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Animechan only indexes anime; for manga/light novels we have no source.
    const quotes: QuoteOut[] = type === "ANIME" ? await fetchAnimechan(title) : [];

    // Persist to the shared cache server-side (clients have read-only access).
    let inserted: unknown[] = [];
    if (quotes.length > 0) {
      const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
      const { data, error } = await admin
        .from("title_quotes")
        .insert(
          quotes.map((q) => ({
            anilist_id,
            title,
            quote: q.quote.slice(0, 1000),
            character_name: q.character_name ? String(q.character_name).slice(0, 200) : null,
            source: q.source,
          })),
        )
        .select();
      if (error) {
        console.error("title_quotes insert error", error);
      } else {
        inserted = data ?? [];
      }
    }

    return new Response(
      JSON.stringify({ anilist_id, title, quotes, inserted }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("fetch-quotes error", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
