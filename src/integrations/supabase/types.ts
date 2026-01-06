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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      account_research: {
        Row: {
          account_name: string
          created_at: string
          id: string
          research_data: Json | null
          research_markdown: string
        }
        Insert: {
          account_name: string
          created_at?: string
          id?: string
          research_data?: Json | null
          research_markdown: string
        }
        Update: {
          account_name?: string
          created_at?: string
          id?: string
          research_data?: Json | null
          research_markdown?: string
        }
        Relationships: []
      }
      ae_activities: {
        Row: {
          activity_type: string
          created_at: string
          id: string
          metadata: Json | null
          outreach_card_name: string
        }
        Insert: {
          activity_type: string
          created_at?: string
          id?: string
          metadata?: Json | null
          outreach_card_name: string
        }
        Update: {
          activity_type?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          outreach_card_name?: string
        }
        Relationships: []
      }
      ae_chat_messages: {
        Row: {
          account_name: string
          content: string
          created_at: string
          id: string
          role: string
          session_id: string
          user_id: string | null
        }
        Insert: {
          account_name: string
          content: string
          created_at?: string
          id?: string
          role: string
          session_id: string
          user_id?: string | null
        }
        Update: {
          account_name?: string
          content?: string
          created_at?: string
          id?: string
          role?: string
          session_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      ae_feedback: {
        Row: {
          comment: string | null
          created_at: string
          feedback_type: string
          id: string
          outreach_card_name: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          feedback_type: string
          id?: string
          outreach_card_name: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          feedback_type?: string
          id?: string
          outreach_card_name?: string
        }
        Relationships: []
      }
      ai_usage_tracking: {
        Row: {
          created_at: string
          error_message: string | null
          function_name: string
          id: string
          outreach_type: string | null
          stage_name: string | null
          success: boolean
          tokens_used: number | null
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          function_name: string
          id?: string
          outreach_type?: string | null
          stage_name?: string | null
          success?: boolean
          tokens_used?: number | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          function_name?: string
          id?: string
          outreach_type?: string | null
          stage_name?: string | null
          success?: boolean
          tokens_used?: number | null
        }
        Relationships: []
      }
      comparison_cache: {
        Row: {
          cache_key: string
          comparison_markdown: string
          created_at: string
          expires_at: string
          id: string
          report1_id: string
          report2_id: string
        }
        Insert: {
          cache_key: string
          comparison_markdown: string
          created_at?: string
          expires_at?: string
          id?: string
          report1_id: string
          report2_id: string
        }
        Update: {
          cache_key?: string
          comparison_markdown?: string
          created_at?: string
          expires_at?: string
          id?: string
          report1_id?: string
          report2_id?: string
        }
        Relationships: []
      }
      custom_outreaches: {
        Row: {
          account_name: string
          body: string
          created_at: string
          id: string
          name: string
          outreach_type: string
          subject: string | null
          updated_at: string
        }
        Insert: {
          account_name: string
          body: string
          created_at?: string
          id?: string
          name: string
          outreach_type?: string
          subject?: string | null
          updated_at?: string
        }
        Update: {
          account_name?: string
          body?: string
          created_at?: string
          id?: string
          name?: string
          outreach_type?: string
          subject?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      document_versions: {
        Row: {
          change_type: string
          created_at: string
          description: string | null
          document_id: string
          id: string
          tags: string[] | null
          version_number: number
        }
        Insert: {
          change_type?: string
          created_at?: string
          description?: string | null
          document_id: string
          id?: string
          tags?: string[] | null
          version_number?: number
        }
        Update: {
          change_type?: string
          created_at?: string
          description?: string | null
          document_id?: string
          id?: string
          tags?: string[] | null
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "document_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "knowledge_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      generation_cache: {
        Row: {
          body: string
          cache_key: string
          config_snapshot: Json
          created_at: string
          expires_at: string
          id: string
          outreach_type: string | null
          stage_name: string
          subject: string
        }
        Insert: {
          body: string
          cache_key: string
          config_snapshot?: Json
          created_at?: string
          expires_at?: string
          id?: string
          outreach_type?: string | null
          stage_name: string
          subject: string
        }
        Update: {
          body?: string
          cache_key?: string
          config_snapshot?: Json
          created_at?: string
          expires_at?: string
          id?: string
          outreach_type?: string | null
          stage_name?: string
          subject?: string
        }
        Relationships: []
      }
      knowledge_documents: {
        Row: {
          created_at: string
          description: string | null
          extracted_content: string | null
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id: string
          is_processed: boolean | null
          processing_error: string | null
          processing_status: string | null
          tags: string[] | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          extracted_content?: string | null
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id?: string
          is_processed?: boolean | null
          processing_error?: string | null
          processing_status?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          extracted_content?: string | null
          file_name?: string
          file_path?: string
          file_size?: number
          file_type?: string
          id?: string
          is_processed?: boolean | null
          processing_error?: string | null
          processing_status?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      market_research_sessions: {
        Row: {
          created_at: string
          custom_name: string | null
          id: string
          is_favorite: boolean | null
          is_public: boolean | null
          notes: string | null
          prompt: string
          report_markdown: string
          share_token: string | null
        }
        Insert: {
          created_at?: string
          custom_name?: string | null
          id?: string
          is_favorite?: boolean | null
          is_public?: boolean | null
          notes?: string | null
          prompt: string
          report_markdown: string
          share_token?: string | null
        }
        Update: {
          created_at?: string
          custom_name?: string | null
          id?: string
          is_favorite?: boolean | null
          is_public?: boolean | null
          notes?: string | null
          prompt?: string
          report_markdown?: string
          share_token?: string | null
        }
        Relationships: []
      }
      model_comparison_cache: {
        Row: {
          cache_key: string
          created_at: string
          expires_at: string
          id: string
          is_public: boolean | null
          left_model: string
          left_output: Json
          metrics: Json
          outreach_type: string
          right_model: string
          right_output: Json
          share_token: string | null
          stage_name: string
          system_prompt_hash: string
        }
        Insert: {
          cache_key: string
          created_at?: string
          expires_at?: string
          id?: string
          is_public?: boolean | null
          left_model: string
          left_output: Json
          metrics: Json
          outreach_type: string
          right_model: string
          right_output: Json
          share_token?: string | null
          stage_name: string
          system_prompt_hash: string
        }
        Update: {
          cache_key?: string
          created_at?: string
          expires_at?: string
          id?: string
          is_public?: boolean | null
          left_model?: string
          left_output?: Json
          metrics?: Json
          outreach_type?: string
          right_model?: string
          right_output?: Json
          share_token?: string | null
          stage_name?: string
          system_prompt_hash?: string
        }
        Relationships: []
      }
      perplexity_cache: {
        Row: {
          citations: Json
          created_at: string
          expires_at: string
          id: string
          query_hash: string
          query_text: string
          response_content: string
        }
        Insert: {
          citations?: Json
          created_at?: string
          expires_at?: string
          id?: string
          query_hash: string
          query_text: string
          response_content: string
        }
        Update: {
          citations?: Json
          created_at?: string
          expires_at?: string
          id?: string
          query_hash?: string
          query_text?: string
          response_content?: string
        }
        Relationships: []
      }
      prompt_versions: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          prompt: string
          stage_name: string
          version_number: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          prompt: string
          stage_name: string
          version_number?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          prompt?: string
          stage_name?: string
          version_number?: number
        }
        Relationships: []
      }
      prospects: {
        Row: {
          company_name: string
          contact_name: string
          contacts: Json | null
          created_at: string
          email: string
          id: string
          industry: string
          lead_score: number
          location: string
          session_id: string
          size: string
          title: string
          user_id: string | null
        }
        Insert: {
          company_name: string
          contact_name: string
          contacts?: Json | null
          created_at?: string
          email: string
          id?: string
          industry: string
          lead_score?: number
          location: string
          session_id: string
          size: string
          title: string
          user_id?: string | null
        }
        Update: {
          company_name?: string
          contact_name?: string
          contacts?: Json | null
          created_at?: string
          email?: string
          id?: string
          industry?: string
          lead_score?: number
          location?: string
          session_id?: string
          size?: string
          title?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prospects_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "market_research_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_emails: {
        Row: {
          body: string
          created_at: string | null
          data_sources: Json
          email_template: string | null
          id: string
          parameters: Json
          presentation_template: string | null
          stage_name: string
          subject: string
          updated_at: string | null
        }
        Insert: {
          body: string
          created_at?: string | null
          data_sources?: Json
          email_template?: string | null
          id?: string
          parameters?: Json
          presentation_template?: string | null
          stage_name: string
          subject: string
          updated_at?: string | null
        }
        Update: {
          body?: string
          created_at?: string | null
          data_sources?: Json
          email_template?: string | null
          id?: string
          parameters?: Json
          presentation_template?: string | null
          stage_name?: string
          subject?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      stage_configurations: {
        Row: {
          ai_model: string | null
          call_script_template: string | null
          created_at: string | null
          custom_parameters: Json | null
          custom_system_prompt: string | null
          custom_tone: string | null
          data_sources: Json
          display_order: number | null
          email_body_template: string | null
          email_subject_template: string | null
          email_template: string | null
          id: string
          knowledge_document_ids: string[] | null
          outreach_type: string | null
          parent_stage: string | null
          prompt: string
          stage_description: string | null
          stage_name: string
          tone_of_voice: string | null
          trigger_rule: string | null
          updated_at: string | null
          voicemail_template: string | null
        }
        Insert: {
          ai_model?: string | null
          call_script_template?: string | null
          created_at?: string | null
          custom_parameters?: Json | null
          custom_system_prompt?: string | null
          custom_tone?: string | null
          data_sources?: Json
          display_order?: number | null
          email_body_template?: string | null
          email_subject_template?: string | null
          email_template?: string | null
          id?: string
          knowledge_document_ids?: string[] | null
          outreach_type?: string | null
          parent_stage?: string | null
          prompt?: string
          stage_description?: string | null
          stage_name: string
          tone_of_voice?: string | null
          trigger_rule?: string | null
          updated_at?: string | null
          voicemail_template?: string | null
        }
        Update: {
          ai_model?: string | null
          call_script_template?: string | null
          created_at?: string | null
          custom_parameters?: Json | null
          custom_system_prompt?: string | null
          custom_tone?: string | null
          data_sources?: Json
          display_order?: number | null
          email_body_template?: string | null
          email_subject_template?: string | null
          email_template?: string | null
          id?: string
          knowledge_document_ids?: string[] | null
          outreach_type?: string | null
          parent_stage?: string | null
          prompt?: string
          stage_description?: string | null
          stage_name?: string
          tone_of_voice?: string | null
          trigger_rule?: string | null
          updated_at?: string | null
          voicemail_template?: string | null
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
