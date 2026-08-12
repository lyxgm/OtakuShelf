export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      entries: {
        Row: {
          anilist_id: number
          banner_image: string | null
          category: string
          chapters: number | null
          cover_image: string | null
          created_at: string
          duration: number | null
          episodes: number | null
          format: string | null
          genres: string[] | null
          id: string
          is_favorite: boolean
          quote: string | null
          release_status: string | null
          rewatch_count: number
          season: string | null
          season_year: number | null
          synopsis: string | null
          title: string
          type: string
          updated_at: string
          user_id: string | null
          volumes: number | null
          year: number | null
        }
        Insert: {
          anilist_id: number
          banner_image?: string | null
          category?: string
          chapters?: number | null
          cover_image?: string | null
          created_at?: string
          duration?: number | null
          episodes?: number | null
          format?: string | null
          genres?: string[] | null
          id?: string
          is_favorite?: boolean
          quote?: string | null
          release_status?: string | null
          rewatch_count?: number
          season?: string | null
          season_year?: number | null
          synopsis?: string | null
          title: string
          type: string
          updated_at?: string
          user_id?: string | null
          volumes?: number | null
          year?: number | null
        }
        Update: {
          anilist_id?: number
          banner_image?: string | null
          category?: string
          chapters?: number | null
          cover_image?: string | null
          created_at?: string
          duration?: number | null
          episodes?: number | null
          format?: string | null
          genres?: string[] | null
          id?: string
          is_favorite?: boolean
          quote?: string | null
          release_status?: string | null
          rewatch_count?: number
          season?: string | null
          season_year?: number | null
          synopsis?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string | null
          volumes?: number | null
          year?: number | null
        }
        Relationships: []
      }
      title_quotes: {
        Row: {
          anilist_id: number
          character_name: string | null
          created_at: string
          id: string
          quote: string
          source: string
          title: string
        }
        Insert: {
          anilist_id: number
          character_name?: string | null
          created_at?: string
          id?: string
          quote: string
          source?: string
          title: string
        }
        Update: {
          anilist_id?: number
          character_name?: string | null
          created_at?: string
          id?: string
          quote?: string
          source?: string
          title?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          username: string | null
          bio: string | null
          location: string | null
          avatar_url: string | null
          banner_url: string | null
          created_at: string
          updated_at: string
          theme: string
          language: string
          default_category: string
          default_type: string
          notif_email: boolean
          notif_push: boolean
          notif_new_ep: boolean
          notif_recommend: boolean
          notif_activity: boolean
          profile_public: boolean
          show_stats: boolean
          show_activity: boolean
        }
        Insert: {
          id: string
          username?: string | null
          bio?: string | null
          location?: string | null
          avatar_url?: string | null
          banner_url?: string | null
          created_at?: string
          updated_at?: string
          theme?: string
          language?: string
          default_category?: string
          default_type?: string
          notif_email?: boolean
          notif_push?: boolean
          notif_new_ep?: boolean
          notif_recommend?: boolean
          notif_activity?: boolean
          profile_public?: boolean
          show_stats?: boolean
          show_activity?: boolean
        }
        Update: {
          id?: string
          username?: string | null
          bio?: string | null
          location?: string | null
          avatar_url?: string | null
          banner_url?: string | null
          created_at?: string
          updated_at?: string
          theme?: string
          language?: string
          default_category?: string
          default_type?: string
          notif_email?: boolean
          notif_push?: boolean
          notif_new_ep?: boolean
          notif_recommend?: boolean
          notif_activity?: boolean
          profile_public?: boolean
          show_stats?: boolean
          show_activity?: boolean
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
