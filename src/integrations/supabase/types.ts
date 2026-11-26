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
      activities: {
        Row: {
          created_at: string
          id: string
          note: string | null
          plant_id: string | null
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          plant_id?: string | null
          type: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          plant_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "plants"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_entries: {
        Row: {
          created_at: string
          flower_count: number | null
          height_cm: number | null
          id: string
          leaf_count: number | null
          note: string | null
          photo_url: string | null
          plant_id: string
          recorded_on: string
          user_id: string
        }
        Insert: {
          created_at?: string
          flower_count?: number | null
          height_cm?: number | null
          id?: string
          leaf_count?: number | null
          note?: string | null
          photo_url?: string | null
          plant_id: string
          recorded_on?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          flower_count?: number | null
          height_cm?: number | null
          id?: string
          leaf_count?: number | null
          note?: string | null
          photo_url?: string | null
          plant_id?: string
          recorded_on?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_entries_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "plants"
            referencedColumns: ["id"]
          },
        ]
      }
      health_issues: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          plant_id: string | null
          recheck_on: string | null
          status: string
          title: string
          treatment: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          plant_id?: string | null
          recheck_on?: string | null
          status?: string
          title: string
          treatment?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          plant_id?: string | null
          recheck_on?: string | null
          status?: string
          title?: string
          treatment?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_issues_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "plants"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_access: {
        Row: {
          email: string
        }
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      plants: {
        Row: {
          acquired_on: string | null
          archived: boolean
          care: Json | null
          common_name: string | null
          created_at: string
          drainage: boolean | null
          environment: string
          flowering: boolean | null
          health: string
          id: string
          last_watered: string | null
          location: string | null
          nickname: string
          notes: string | null
          photo_url: string | null
          pot_size: string | null
          scientific_name: string | null
          soil_type: string | null
          sunlight: string | null
          user_id: string
        }
        Insert: {
          acquired_on?: string | null
          archived?: boolean
          care?: Json | null
          common_name?: string | null
          created_at?: string
          drainage?: boolean | null
          environment?: string
          flowering?: boolean | null
          health?: string
          id?: string
          last_watered?: string | null
          location?: string | null
          nickname: string
          notes?: string | null
          photo_url?: string | null
          pot_size?: string | null
          scientific_name?: string | null
          soil_type?: string | null
          sunlight?: string | null
          user_id?: string
        }
        Update: {
          acquired_on?: string | null
          archived?: boolean
          care?: Json | null
          common_name?: string | null
          created_at?: string
          drainage?: boolean | null
          environment?: string
          flowering?: boolean | null
          health?: string
          id?: string
          last_watered?: string | null
          location?: string | null
          nickname?: string
          notes?: string | null
          photo_url?: string | null
          pot_size?: string | null
          scientific_name?: string | null
          soil_type?: string | null
          sunlight?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          display_name: string
          id: string
          preferences: Json
        }
        Insert: {
          avatar_url?: string | null
          display_name?: string
          id: string
          preferences?: Json
        }
        Update: {
          avatar_url?: string | null
          display_name?: string
          id?: string
          preferences?: Json
        }
        Relationships: []
      }
      scans: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          mode: string
          plant_id: string | null
          result: Json
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          mode: string
          plant_id?: string | null
          result: Json
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          mode?: string
          plant_id?: string | null
          result?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scans_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "plants"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          city: string | null
          latitude: number | null
          length_unit: string
          locations: string[]
          longitude: number | null
          temp_unit: string
          user_id: string
        }
        Insert: {
          city?: string | null
          latitude?: number | null
          length_unit?: string
          locations?: string[]
          longitude?: number | null
          temp_unit?: string
          user_id?: string
        }
        Update: {
          city?: string | null
          latitude?: number | null
          length_unit?: string
          locations?: string[]
          longitude?: number | null
          temp_unit?: string
          user_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          completed_at: string | null
          created_at: string
          due_date: string
          id: string
          plant_id: string | null
          priority: string
          recurrence_days: number | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          due_date?: string
          id?: string
          plant_id?: string | null
          priority?: string
          recurrence_days?: number | null
          title: string
          type?: string
          user_id?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          due_date?: string
          id?: string
          plant_id?: string | null
          priority?: string
          recurrence_days?: number | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "plants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_plant_owner: { Args: never; Returns: boolean }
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
