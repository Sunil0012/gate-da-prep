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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      mock_test_attempts: {
        Row: {
          answers: Json | null
          completed_at: string | null
          id: string
          mock_test_id: string
          questions: Json
          score: number | null
          started_at: string | null
          time_taken_seconds: number | null
          total_correct: number | null
          total_unanswered: number | null
          total_wrong: number | null
          user_id: string
        }
        Insert: {
          answers?: Json | null
          completed_at?: string | null
          id?: string
          mock_test_id: string
          questions?: Json
          score?: number | null
          started_at?: string | null
          time_taken_seconds?: number | null
          total_correct?: number | null
          total_unanswered?: number | null
          total_wrong?: number | null
          user_id: string
        }
        Update: {
          answers?: Json | null
          completed_at?: string | null
          id?: string
          mock_test_id?: string
          questions?: Json
          score?: number | null
          started_at?: string | null
          time_taken_seconds?: number | null
          total_correct?: number | null
          total_unanswered?: number | null
          total_wrong?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mock_test_attempts_mock_test_id_fkey"
            columns: ["mock_test_id"]
            isOneToOne: false
            referencedRelation: "mock_tests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mock_test_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mock_tests: {
        Row: {
          created_at: string | null
          description: string | null
          duration_minutes: number | null
          id: string
          is_active: boolean | null
          name: string
          subjects: string[] | null
          total_marks: number | null
          total_questions: number | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          subjects?: string[] | null
          total_marks?: number | null
          total_questions?: number | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          subjects?: string[] | null
          total_marks?: number | null
          total_questions?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          college: string | null
          correct_answers: number | null
          created_at: string | null
          elo_rating: number | null
          email: string
          full_name: string | null
          id: string
          preferred_subjects: string[] | null
          study_hours: number | null
          target_gate_year: number | null
          total_questions_attempted: number | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          college?: string | null
          correct_answers?: number | null
          created_at?: string | null
          elo_rating?: number | null
          email: string
          full_name?: string | null
          id: string
          preferred_subjects?: string[] | null
          study_hours?: number | null
          target_gate_year?: number | null
          total_questions_attempted?: number | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          college?: string | null
          correct_answers?: number | null
          created_at?: string | null
          elo_rating?: number | null
          email?: string
          full_name?: string | null
          id?: string
          preferred_subjects?: string[] | null
          study_hours?: number | null
          target_gate_year?: number | null
          total_questions_attempted?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      question_attempts: {
        Row: {
          attempted_at: string | null
          id: string
          is_correct: boolean
          question_elo_after: number
          question_elo_before: number
          question_id: string
          selected_option: number
          time_taken_seconds: number | null
          user_elo_after: number
          user_elo_before: number
          user_id: string
        }
        Insert: {
          attempted_at?: string | null
          id?: string
          is_correct: boolean
          question_elo_after: number
          question_elo_before: number
          question_id: string
          selected_option: number
          time_taken_seconds?: number | null
          user_elo_after: number
          user_elo_before: number
          user_id: string
        }
        Update: {
          attempted_at?: string | null
          id?: string
          is_correct?: boolean
          question_elo_after?: number
          question_elo_before?: number
          question_id?: string
          selected_option?: number
          time_taken_seconds?: number | null
          user_elo_after?: number
          user_elo_before?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_attempts_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          content: string
          correct_option: number
          created_at: string | null
          difficulty: string | null
          elo_rating: number | null
          explanation: string | null
          id: string
          options: Json
          subject_id: string
          times_attempted: number | null
          times_correct: number | null
          updated_at: string | null
        }
        Insert: {
          content: string
          correct_option: number
          created_at?: string | null
          difficulty?: string | null
          elo_rating?: number | null
          explanation?: string | null
          id?: string
          options?: Json
          subject_id: string
          times_attempted?: number | null
          times_correct?: number | null
          updated_at?: string | null
        }
        Update: {
          content?: string
          correct_option?: number
          created_at?: string | null
          difficulty?: string | null
          elo_rating?: number | null
          explanation?: string | null
          id?: string
          options?: Json
          subject_id?: string
          times_attempted?: number | null
          times_correct?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      study_sessions: {
        Row: {
          correct_answers: number | null
          duration_minutes: number | null
          ended_at: string | null
          id: string
          questions_attempted: number | null
          session_type: string | null
          started_at: string | null
          subject_id: string | null
          user_id: string
        }
        Insert: {
          correct_answers?: number | null
          duration_minutes?: number | null
          ended_at?: string | null
          id?: string
          questions_attempted?: number | null
          session_type?: string | null
          started_at?: string | null
          subject_id?: string | null
          user_id: string
        }
        Update: {
          correct_answers?: number | null
          duration_minutes?: number | null
          ended_at?: string | null
          id?: string
          questions_attempted?: number | null
          session_type?: string | null
          started_at?: string | null
          subject_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_sessions_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          name: string
          question_count: number | null
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          question_count?: number | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          question_count?: number | null
        }
        Relationships: []
      }
      user_question_history: {
        Row: {
          question_id: string
          seen_at: string | null
          user_id: string
        }
        Insert: {
          question_id: string
          seen_at?: string | null
          user_id: string
        }
        Update: {
          question_id?: string
          seen_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_question_history_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_question_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_elo_change: {
        Args: { is_correct: boolean; question_elo: number; user_elo: number }
        Returns: Json
      }
      get_adaptive_questions: {
        Args: { p_limit?: number; p_subject_id?: string }
        Returns: {
          content: string
          difficulty: string
          elo_rating: number
          id: string
          options: Json
          subject_id: string
        }[]
      }
      record_question_attempt: {
        Args: {
          p_question_id: string
          p_selected_option: number
          p_time_taken_seconds?: number
        }
        Returns: Json
      }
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
