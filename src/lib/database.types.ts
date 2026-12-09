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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admins: {
        Row: {
          user_id: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          user_id: string
          username?: string | null
        }
        Update: {
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      comments: {
        Row: {
          body: string
          created_at: string
          edited_at: string | null
          id: number
          parent_id: number | null
          post_id: number | null
          problem_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          edited_at?: string | null
          id?: never
          parent_id?: number | null
          post_id?: number | null
          problem_id?: string | null
          user_id?: string
        }
        Update: {
          body?: string
          created_at?: string
          edited_at?: string | null
          id?: never
          parent_id?: number | null
          post_id?: number | null
          problem_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: number
          joined_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: number
          joined_at?: string
          user_id: string
        }
        Update: {
          group_id?: number
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_tasks: {
        Row: {
          created_at: string
          group_id: number
          id: number
          kind: string
          ref: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: number
          id?: never
          kind: string
          ref: string
        }
        Update: {
          created_at?: string
          group_id?: number
          id?: never
          kind?: string
          ref?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_tasks_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          created_at: string
          id: number
          invite_code: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          invite_code?: string
          name: string
          owner_id?: string
        }
        Update: {
          created_at?: string
          id?: never
          invite_code?: string
          name?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "groups_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      olympiads: {
        Row: {
          id: string
          level: string
          name: string
          name_en: string
          note: string
          note_en: string
          period_note: string
          period_note_en: string
          typical_month: number
          url: string
        }
        ComputedFields: never
        Insert: {
          id: string
          level: string
          name: string
          name_en?: string
          note?: string
          note_en?: string
          period_note?: string
          period_note_en?: string
          typical_month: number
          url: string
        }
        Update: {
          id?: string
          level?: string
          name?: string
          name_en?: string
          note?: string
          note_en?: string
          period_note?: string
          period_note_en?: string
          typical_month?: number
          url?: string
        }
        Relationships: []
      }
      path_problems: {
        Row: {
          path_slug: string
          position: number
          problem_id: string
        }
        ComputedFields: never
        Insert: {
          path_slug: string
          position: number
          problem_id: string
        }
        Update: {
          path_slug?: string
          position?: number
          problem_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "path_problems_path_slug_fkey"
            columns: ["path_slug"]
            isOneToOne: false
            referencedRelation: "paths"
            referencedColumns: ["slug"]
          },
          {
            foreignKeyName: "path_problems_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
        ]
      }
      paths: {
        Row: {
          description: string
          description_en: string
          level: string
          slug: string
          sort: number
          title: string
          title_en: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          description_en?: string
          level: string
          slug: string
          sort?: number
          title: string
          title_en?: string
        }
        Update: {
          description?: string
          description_en?: string
          level?: string
          slug?: string
          sort?: number
          title?: string
          title_en?: string
        }
        Relationships: []
      }
      platforms: {
        Row: {
          description: string
          description_en: string
          id: string
          lang: string
          name: string
          name_en: string
          sort: number
          url: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          description_en?: string
          id: string
          lang?: string
          name: string
          name_en?: string
          sort?: number
          url: string
        }
        Update: {
          description?: string
          description_en?: string
          id?: string
          lang?: string
          name?: string
          name_en?: string
          sort?: number
          url?: string
        }
        Relationships: []
      }
      post_likes: {
        Row: {
          created_at: string
          post_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          post_id: number
          user_id?: string
        }
        Update: {
          created_at?: string
          post_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          body: string
          created_at: string
          edited_at: string | null
          id: number
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          edited_at?: string | null
          id?: never
          title: string
          user_id?: string
        }
        Update: {
          body?: string
          created_at?: string
          edited_at?: string | null
          id?: never
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      problems: {
        Row: {
          created_at: string
          difficulty: string
          id: string
          level: number | null
          mix: string | null
          platform_id: string
          rating: number | null
          source: string | null
          tags: string[]
          title: string
          title_en: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          difficulty: string
          id: string
          level?: never
          mix?: never
          platform_id: string
          rating?: number | null
          source?: string | null
          tags?: string[]
          title: string
          title_en?: string
          url: string
        }
        Update: {
          created_at?: string
          difficulty?: string
          id?: string
          level?: never
          mix?: never
          platform_id?: string
          rating?: number | null
          source?: string | null
          tags?: string[]
          title?: string
          title_en?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "problems_platform_id_fkey"
            columns: ["platform_id"]
            isOneToOne: false
            referencedRelation: "platforms"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          atcoder_handle: string
          avatar_url: string | null
          banned_at: string | null
          bio: string
          cf_handle: string
          created_at: string
          github_login: string | null
          id: string
          location: string
          username: string
        }
        ComputedFields: never
        Insert: {
          atcoder_handle?: string
          avatar_url?: string | null
          banned_at?: string | null
          bio?: string
          cf_handle?: string
          created_at?: string
          github_login?: string | null
          id: string
          location?: string
          username: string
        }
        Update: {
          atcoder_handle?: string
          avatar_url?: string | null
          banned_at?: string | null
          bio?: string
          cf_handle?: string
          created_at?: string
          github_login?: string | null
          id?: string
          location?: string
          username?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          comment_id: number | null
          created_at: string
          id: number
          note: string
          post_id: number | null
          reason: string
          reporter_id: string
        }
        ComputedFields: never
        Insert: {
          comment_id?: number | null
          created_at?: string
          id?: never
          note?: string
          post_id?: number | null
          reason: string
          reporter_id?: string
        }
        Update: {
          comment_id?: number | null
          created_at?: string
          id?: never
          note?: string
          post_id?: number | null
          reason?: string
          reporter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_progress: {
        Row: {
          at: string
          bookmarks: string[]
          cf: string
          lectures_read: string[]
          manual: string[]
          practice_history: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          at?: string
          bookmarks?: string[]
          cf?: string
          lectures_read?: string[]
          manual?: string[]
          practice_history?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Update: {
          at?: string
          bookmarks?: string[]
          cf?: string
          lectures_read?: string[]
          manual?: string[]
          practice_history?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      comment_counts: {
        Row: {
          n: number | null
          problem_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "comments_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      daily_problems: {
        Args: { n?: number }
        Returns: {
          created_at: string
          difficulty: string
          id: string
          level: number | null
          mix: string | null
          platform_id: string
          rating: number | null
          source: string | null
          tags: string[]
          title: string
          title_en: string
          url: string
        }[]
        SetofOptions: {
          from: "*"
          to: "problems"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      delete_my_account: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      group_by_code: {
        Args: { code: string }
        Returns: {
          id: number
          joined: boolean
          name: string
          owner: string
        }[]
      }
      in_group: { Args: { g: number }; Returns: boolean }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      join_group: { Args: { code: string }; Returns: number }
      owns_group: { Args: { g: number }; Returns: boolean }
      set_ban: { Args: { banned: boolean; target: string }; Returns: undefined }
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
