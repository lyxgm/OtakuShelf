// Fetch character quotes for an anime/manga/LN title.
// Strategy: try Animechan (anime only) first, then fall back to Lovable AI.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface QuoteOut {
  quote: string;
  character_name: string | null;
  source: "animechan" | "ai";
}

async function fetchAnimechan(title: string): Promise<QuoteOut[]> {
  try {
    const url = `https://animechan.io/api/v1/quotes/search?anime=${encodeURIComponent(title)}`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return [];
    const json = await res.json();
    const list: any[] = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
    return list
      .slice(0, 5)
      .map((q) => ({
        quote: String(q.content ?? q.quote ?? "").trim(),
        character_name: q.character?.name ?? q.character ?? null,
        source: "animechan" as const,
      }))
      .filter((q) => q.quote.length > 0);
  } catch (e) {
    console.log("Animechan failed:", e);
    return [];
  }
}

async function fetchAI(title: string, type: string): Promise<QuoteOut[]> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

  const typeLabel =
    type === "MANGA" ? "manga" : type === "LIGHT_NOVEL" ? "light novel" : "anime";

  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        {
          role: "system",
          content:
            "You are an expert on anime, manga, and light novels. Return only authentic, well-known quotes that actually appear in the work. Never invent quotes. If you don't know any real quotes from a work, return an empty array.",
        },
        {
          role: "user",
          content: `Provide 3-5 iconic, memorable quotes from the ${typeLabel} "${title}". Only return real quotes that genuinely appear in the work.`,
        },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "return_quotes",
            description: "Return a list of real, iconic quotes from the work.",
            parameters: {
              type: "object",
              properties: {
                quotes: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      quote: { type: "string" },
                      character_name: { type: "string" },
                    },
                    required: ["quote", "character_name"],
                    additionalProperties: false,
                  },
                },
              },
              required: ["quotes"],
              additionalProperties: false,
            },
          },
        },
      ],
      tool_choice: { type: "function", function: { name: "return_quotes" } },
    }),
  });

  if (res.status === 429 || res.status === 402) {
    const msg =
      res.status === 429
        ? "Rate limit reached for AI quotes."
        : "AI credits exhausted. Add credits in Settings → Workspace → Usage.";
    throw new Error(msg);
  }
  if (!res.ok) {
    const t = await res.text();
    console.error("AI gateway error", res.status, t);
    return [];
  }

  const json = await res.json();
  const args = json?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
  if (!args) return [];
  try {
    const parsed = JSON.parse(args);
    const quotes: any[] = Array.isArray(parsed?.quotes) ? parsed.quotes : [];
    return quotes
      .map((q) => ({
        quote: String(q.quote ?? "").trim(),
        character_name: q.character_name ? String(q.character_name) : null,
        source: "ai" as const,
      }))
      .filter((q) => q.quote.length > 0);
  } catch {
    return [];
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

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

    let quotes: QuoteOut[] = [];
    if (type === "ANIME") {
      quotes = await fetchAnimechan(title);
    }
    if (quotes.length === 0) {
      quotes = await fetchAI(title, type ?? "ANIME");
    }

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
