import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Profile {
  id: string;
  username: string | null;
  bio: string | null;
  location: string | null;
  avatar_url: string | null;
  banner_url: string | null;
  created_at: string;
  updated_at: string;
  theme: string;
  language: string;
  default_category: string;
  default_type: string;
  notif_email: boolean;
  notif_push: boolean;
  notif_new_ep: boolean;
  notif_recommend: boolean;
  notif_activity: boolean;
  profile_public: boolean;
  show_stats: boolean;
  show_activity: boolean;
}

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ["profile", userId],
    enabled: !!userId,
    queryFn: async (): Promise<Profile | null> => {
      if (!userId) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw error;
      return data as Profile | null;
    },
  });
}

export function useUpsertProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<Profile> & { id: string }) => {
      const { data, error } = await supabase
        .from("profiles")
        .upsert({ ...patch, updated_at: new Date().toISOString() })
        .select()
        .single();
      if (error) throw error;
      return data as Profile;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["profile", data.id] });
    },
  });
}
