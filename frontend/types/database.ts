export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      activities: {
        Row: {
          activity_type: string
          client_id: string | null
          created_at: string | null
          description: string | null
          id: string
          metadata: Json | null
          performed_by: string | null
          title: string
        }
        Insert: {
          activity_type: string
          client_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          performed_by?: string | null
          title: string
        }
        Update: {
          activity_type?: string
          client_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          performed_by?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      client_visits: {
        Row: {
          address: string | null
          client_id: string | null
          contact_number: string | null
          contact_person: string | null
          created_at: string | null
          email: string | null
          follow_up: string | null
          id: string
          partnership_potential: string | null
          product_service: string | null
          remarks: string | null
          shipping_type: string | null
          visit_date: string | null
        }
        Insert: {
          address?: string | null
          client_id?: string | null
          contact_number?: string | null
          contact_person?: string | null
          created_at?: string | null
          email?: string | null
          follow_up?: string | null
          id?: string
          partnership_potential?: string | null
          product_service?: string | null
          remarks?: string | null
          shipping_type?: string | null
          visit_date?: string | null
        }
        Update: {
          address?: string | null
          client_id?: string | null
          contact_number?: string | null
          contact_person?: string | null
          created_at?: string | null
          email?: string | null
          follow_up?: string | null
          id?: string
          partnership_potential?: string | null
          product_service?: string | null
          remarks?: string | null
          shipping_type?: string | null
          visit_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_visits_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          address: string | null
          client_name: string
          client_uuid: string | null
          contact_number: string | null
          contact_person: string | null
          created_at: string | null
          email: string | null
          id: string
          last_follow_up: string | null
          next_follow_up: string | null
          notes: string | null
          partnership_potential: string | null
          priority: string | null
          product_service: string | null
          shipping_type: string | null
          stage_id: number | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          client_name: string
          client_uuid?: string | null
          contact_number?: string | null
          contact_person?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          last_follow_up?: string | null
          next_follow_up?: string | null
          notes?: string | null
          partnership_potential?: string | null
          priority?: string | null
          product_service?: string | null
          shipping_type?: string | null
          stage_id?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          client_name?: string
          client_uuid?: string | null
          contact_number?: string | null
          contact_person?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          last_follow_up?: string | null
          next_follow_up?: string | null
          notes?: string | null
          partnership_potential?: string | null
          priority?: string | null
          product_service?: string | null
          shipping_type?: string | null
          stage_id?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clients_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      follow_ups: {
        Row: {
          client_id: string | null
          completed_date: string | null
          created_at: string | null
          follow_up_type: string | null
          id: string
          is_completed: boolean | null
          message: string | null
          outcome: string | null
          reminder_sent: boolean | null
          scheduled_date: string
          subject: string | null
        }
        Insert: {
          client_id?: string | null
          completed_date?: string | null
          created_at?: string | null
          follow_up_type?: string | null
          id?: string
          is_completed?: boolean | null
          message?: string | null
          outcome?: string | null
          reminder_sent?: boolean | null
          scheduled_date: string
          subject?: string | null
        }
        Update: {
          client_id?: string | null
          completed_date?: string | null
          created_at?: string | null
          follow_up_type?: string | null
          id?: string
          is_completed?: boolean | null
          message?: string | null
          outcome?: string | null
          reminder_sent?: boolean | null
          scheduled_date?: string
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "follow_ups_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_stages: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          display_order: number
          id: number
          name: string
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          display_order: number
          id?: number
          name: string
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number
          id?: number
          name?: string
        }
        Relationships: []
      }
      quotations: {
        Row: {
          adjusted_amount: number | null
          assigned_by: string | null
          client_id: string | null
          client_number: string | null
          created_at: string | null
          destination_country: string | null
          id: string
          notes: string | null
          origin_country: string | null
          quotation_amount: string | null
          quotation_amount_numeric: number | null
          quotation_currency: string | null
          quotation_date: string | null
          quotation_number: string | null
          shipping_type: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          adjusted_amount?: number | null
          assigned_by?: string | null
          client_id?: string | null
          client_number?: string | null
          created_at?: string | null
          destination_country?: string | null
          id?: string
          notes?: string | null
          origin_country?: string | null
          quotation_amount?: string | null
          quotation_amount_numeric?: number | null
          quotation_currency?: string | null
          quotation_date?: string | null
          quotation_number?: string | null
          shipping_type?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          adjusted_amount?: number | null
          assigned_by?: string | null
          client_id?: string | null
          client_number?: string | null
          created_at?: string | null
          destination_country?: string | null
          id?: string
          notes?: string | null
          origin_country?: string | null
          quotation_amount?: string | null
          quotation_amount_numeric?: number | null
          quotation_currency?: string | null
          quotation_date?: string | null
          quotation_number?: string | null
          shipping_type?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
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

// Helper types for easier usage
export type Client = Database['public']['Tables']['clients']['Row']
export type ClientInsert = Database['public']['Tables']['clients']['Insert']
export type ClientUpdate = Database['public']['Tables']['clients']['Update']

export type ClientVisit = Database['public']['Tables']['client_visits']['Row']
export type ClientVisitInsert = Database['public']['Tables']['client_visits']['Insert']

export type Quotation = Database['public']['Tables']['quotations']['Row']
export type QuotationInsert = Database['public']['Tables']['quotations']['Insert']
export type QuotationUpdate = Database['public']['Tables']['quotations']['Update']

export type FollowUp = Database['public']['Tables']['follow_ups']['Row']
export type FollowUpInsert = Database['public']['Tables']['follow_ups']['Insert']
export type FollowUpUpdate = Database['public']['Tables']['follow_ups']['Update']

export type Activity = Database['public']['Tables']['activities']['Row']
export type ActivityInsert = Database['public']['Tables']['activities']['Insert']

export type PipelineStage = Database['public']['Tables']['pipeline_stages']['Row']

// Client with stage relation
export type ClientWithStage = Client & {
  pipeline_stages: PipelineStage | null
}

