import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Category } from "@/lib/categories";
import type { AppType } from "@/lib/anilist";

export interface Entry {
  id: string;
  anilist_id: number;
  title: string;
  synopsis: string | null;
  type: AppType;
  format: string | null;
  season: string | null;
  season_year: number | null;
  year: number | null;
  episodes: number | null;
  chapters: number | null;
  volumes: number | null;
  duration: number | null;
  genres: string[];
  release_status: string | null;
  cover_image: string | null;
  banner_image: string | null;
  category: Category;
  is_favorite: boolean;
  rewatch_count: number;
  quote: string | null;
  created_at: string;
  updated_at: string;
}

export function useEntries() {
  return useQuery({
    queryKey: ["entries"],
    queryFn: async (): Promise<Entry[]> => {
      const { data, error } = await supabase
        .from("entries")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Entry[];
    },
  });
}

export function useEntry(id: string | undefined) {
  return useQuery({
    queryKey: ["entry", id],
    enabled: !!id,
    queryFn: async (): Promise<Entry | null> => {
      if (!id) return null;
      const { data, error } = await supabase.from("entries").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data as Entry | null;
    },
  });
}

export function useAddEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entry: Omit<Entry, "id" | "created_at" | "updated_at">) => {
      const { data: auth } = await supabase.auth.getUser();
      const userId = auth?.user?.id;
      if (!userId) throw new Error("You must be signed in to add titles.");
      const { data, error } = await supabase
        .from("entries")
        .insert({ ...entry, user_id: userId })
        .select()
        .single();
      if (error) throw error;
      return data as Entry;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["entries"] });
    },
  });
}

export function useUpdateEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Entry> }) => {
      const { data, error } = await supabase.from("entries").update(patch).eq("id", id).select().single();
      if (error) throw error;
      return data as Entry;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["entries"] });
      qc.invalidateQueries({ queryKey: ["entry", vars.id] });
    },
  });
}

export function useDeleteEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("entries").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["entries"] });
    },
  });
}