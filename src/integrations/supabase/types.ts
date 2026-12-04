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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      activity_history: {
        Row: {
          action: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      course_enrollments: {
        Row: {
          course_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          area: string
          created_at: string
          created_by: string | null
          duration: string
          enrolled_count: number
          id: string
          institution: string
          level: string
          location: string
          modality: string
          name: string
          period: string
          spots: number
        }
        ComputedFields: never
        Insert: {
          area: string
          created_at?: string
          created_by?: string | null
          duration?: string
          enrolled_count?: number
          id?: string
          institution: string
          level?: string
          location: string
          modality: string
          name: string
          period?: string
          spots?: number
        }
        Update: {
          area?: string
          created_at?: string
          created_by?: string | null
          duration?: string
          enrolled_count?: number
          id?: string
          institution?: string
          level?: string
          location?: string
          modality?: string
          name?: string
          period?: string
          spots?: number
        }
        Relationships: []
      }
      manager_applications: {
        Row: {
          agency: string
          created_at: string
          email: string
          id: string
          job_title: string
          name: string
          reviewed_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agency?: string
          created_at?: string
          email?: string
          id?: string
          job_title?: string
          name?: string
          reviewed_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          agency?: string
          created_at?: string
          email?: string
          id?: string
          job_title?: string
          name?: string
          reviewed_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "manager_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          read: boolean
          text: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          read?: boolean
          text: string
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          read?: boolean
          text?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      opportunities: {
        Row: {
          area: string
          created_at: string
          created_by: string | null
          education: string
          experience: string
          id: string
          modality: string
          org: string
          region: string
          requirements: string
          role: string
          salary: string
        }
        ComputedFields: never
        Insert: {
          area: string
          created_at?: string
          created_by?: string | null
          education?: string
          experience?: string
          id?: string
          modality: string
          org: string
          region: string
          requirements?: string
          role: string
          salary?: string
        }
        Update: {
          area?: string
          created_at?: string
          created_by?: string | null
          education?: string
          experience?: string
          id?: string
          modality?: string
          org?: string
          region?: string
          requirements?: string
          role?: string
          salary?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string
          age: string
          area: string
          availability: string
          bairro: string
          created_at: string
          education: string
          email: string
          experience: string
          id: string
          interests: string
          languages: string
          name: string
          phone: string
          salary_expectation: string
          skills: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          age?: string
          area?: string
          availability?: string
          bairro?: string
          created_at?: string
          education?: string
          email?: string
          experience?: string
          id: string
          interests?: string
          languages?: string
          name?: string
          phone?: string
          salary_expectation?: string
          skills?: string
          updated_at?: string
        }
        Update: {
          account_type?: string
          age?: string
          area?: string
          availability?: string
          bairro?: string
          created_at?: string
          education?: string
          email?: string
          experience?: string
          id?: string
          interests?: string
          languages?: string
          name?: string
          phone?: string
          salary_expectation?: string
          skills?: string
          updated_at?: string
        }
        Relationships: []
      }
      service_requests: {
        Row: {
          agency: string
          bairro: string
          category: string
          citizen_name: string
          created_at: string
          deadline: string
          id: string
          note: string
          protocol: string
          service: string
          service_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agency: string
          bairro?: string
          category?: string
          citizen_name?: string
          created_at?: string
          deadline?: string
          id?: string
          note: string
          protocol?: string
          service: string
          service_id: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          agency?: string
          bairro?: string
          category?: string
          citizen_name?: string
          created_at?: string
          deadline?: string
          id?: string
          note?: string
          protocol?: string
          service?: string
          service_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_view_catalog: { Args: { _user_id: string }; Returns: boolean }
      enroll_course: { Args: { _course_id: string }; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      review_manager_application: {
        Args: { _application_id: string; _approve: boolean }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "gestor"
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
    Enums: {
      app_role: ["admin", "gestor"],
    },
  },
} as const
