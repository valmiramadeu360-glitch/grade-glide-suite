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
      academic_cohorts: {
        Row: {
          class_section: string | null
          course_id: string
          created_at: string
          description: string | null
          entry_semester: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_section?: string | null
          course_id: string
          created_at?: string
          description?: string | null
          entry_semester?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          class_section?: string | null
          course_id?: string
          created_at?: string
          description?: string | null
          entry_semester?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academic_cohorts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      academic_units: {
        Row: {
          acronym: string | null
          campus_id: string
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acronym?: string | null
          campus_id: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          acronym?: string | null
          campus_id?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academic_units_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_announcements: {
        Row: {
          active: boolean
          body: string | null
          created_at: string
          created_by: string | null
          cta_label: string | null
          cta_url: string | null
          ends_at: string | null
          id: string
          poll_options: Json | null
          starts_at: string
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          body?: string | null
          created_at?: string
          created_by?: string | null
          cta_label?: string | null
          cta_url?: string | null
          ends_at?: string | null
          id?: string
          poll_options?: Json | null
          starts_at?: string
          title: string
          type?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          body?: string | null
          created_at?: string
          created_by?: string | null
          cta_label?: string | null
          cta_url?: string | null
          ends_at?: string | null
          id?: string
          poll_options?: Json | null
          starts_at?: string
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      admin_audit_log: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          id: string
          target_id: string
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          id?: string
          target_id: string
          target_type: string
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          id?: string
          target_id?: string
          target_type?: string
        }
        Relationships: []
      }
      ai_chat_threads: {
        Row: {
          created_at: string
          id: string
          messages: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      announcement_poll_votes: {
        Row: {
          announcement_id: string
          created_at: string
          id: string
          option_index: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          id?: string
          option_index: number
          user_id: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          id?: string
          option_index?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_poll_votes_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "admin_announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      atestado_imports: {
        Row: {
          applied_at: string | null
          created_at: string
          extracted_data: NonNullable<Json>
          file_path: string
          id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string | null
          created_at?: string
          extracted_data: NonNullable<Json>
          file_path: string
          id?: string
          status?: string
          user_id: string
        }
        Update: {
          applied_at?: string | null
          created_at?: string
          extracted_data?: NonNullable<Json>
          file_path?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      books: {
        Row: {
          author: string | null
          created_at: string
          discipline_id: string
          end_date: string | null
          id: string
          material_format: string
          pages_read: number | null
          reading_status: string
          start_date: string | null
          title: string
          total_pages: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          discipline_id: string
          end_date?: string | null
          id?: string
          material_format?: string
          pages_read?: number | null
          reading_status?: string
          start_date?: string | null
          title: string
          total_pages?: number | null
          user_id: string
        }
        Update: {
          author?: string | null
          created_at?: string
          discipline_id?: string
          end_date?: string | null
          id?: string
          material_format?: string
          pages_read?: number | null
          reading_status?: string
          start_date?: string | null
          title?: string
          total_pages?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "books_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
        ]
      }
      campus_blocks: {
        Row: {
          campus_id: string
          category: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
          photo_url: string | null
          updated_at: string
          x_percent: number
          y_percent: number
        }
        ComputedFields: never
        Insert: {
          campus_id: string
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          photo_url?: string | null
          updated_at?: string
          x_percent: number
          y_percent: number
        }
        Update: {
          campus_id?: string
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          photo_url?: string | null
          updated_at?: string
          x_percent?: number
          y_percent?: number
        }
        Relationships: [
          {
            foreignKeyName: "campus_blocks_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
      campus_buildings: {
        Row: {
          building_number: number
          campus_id: string | null
          category: string
          created_at: string
          description: string | null
          id: string
          latitude: number | null
          longitude: number | null
          name: string
          opening_hours: string | null
          photo_url: string | null
          services: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          building_number: number
          campus_id?: string | null
          category: string
          created_at?: string
          description?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
          opening_hours?: string | null
          photo_url?: string | null
          services?: string[] | null
          updated_at?: string
        }
        Update: {
          building_number?: number
          campus_id?: string | null
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
          opening_hours?: string | null
          photo_url?: string | null
          services?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campus_buildings_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
      campus_directory_entries: {
        Row: {
          campus_id: string | null
          contact_email: string | null
          created_at: string
          description: string
          hours: string | null
          id: string
          is_active: boolean
          kind: string
          location: string | null
          official_url: string | null
          phone: string | null
          title: string
          university_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campus_id?: string | null
          contact_email?: string | null
          created_at?: string
          description?: string
          hours?: string | null
          id?: string
          is_active?: boolean
          kind: string
          location?: string | null
          official_url?: string | null
          phone?: string | null
          title: string
          university_id: string
          updated_at?: string
        }
        Update: {
          campus_id?: string | null
          contact_email?: string | null
          created_at?: string
          description?: string
          hours?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          location?: string | null
          official_url?: string | null
          phone?: string | null
          title?: string
          university_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campus_directory_entries_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campus_directory_entries_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      campus_events: {
        Row: {
          campus_id: string | null
          created_at: string
          description: string
          ends_at: string | null
          id: string
          is_active: boolean
          location: string | null
          official_url: string | null
          starts_at: string
          title: string
          university_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campus_id?: string | null
          created_at?: string
          description?: string
          ends_at?: string | null
          id?: string
          is_active?: boolean
          location?: string | null
          official_url?: string | null
          starts_at: string
          title: string
          university_id: string
          updated_at?: string
        }
        Update: {
          campus_id?: string | null
          created_at?: string
          description?: string
          ends_at?: string | null
          id?: string
          is_active?: boolean
          location?: string | null
          official_url?: string | null
          starts_at?: string
          title?: string
          university_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campus_events_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campus_events_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      campuses: {
        Row: {
          city: string | null
          created_at: string
          created_by: string | null
          id: string
          map_image_url: string | null
          name: string
          name_key: string | null
          state: string | null
          university_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          map_image_url?: string | null
          name: string
          name_key?: string | null
          state?: string | null
          university_id: string
          updated_at?: string
        }
        Update: {
          city?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          map_image_url?: string | null
          name?: string
          name_key?: string | null
          state?: string | null
          university_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campuses_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      checklist_items: {
        Row: {
          completed: boolean | null
          created_at: string
          discipline_id: string
          id: string
          sort_order: number | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean | null
          created_at?: string
          discipline_id: string
          id?: string
          sort_order?: number | null
          title: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string
          discipline_id?: string
          id?: string
          sort_order?: number | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "checklist_items_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
        ]
      }
      checklist_subtopics: {
        Row: {
          completed: boolean | null
          created_at: string
          id: string
          parent_item_id: string
          sort_order: number | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean | null
          created_at?: string
          id?: string
          parent_item_id: string
          sort_order?: number | null
          title: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string
          id?: string
          parent_item_id?: string
          sort_order?: number | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "checklist_subtopics_parent_item_id_fkey"
            columns: ["parent_item_id"]
            isOneToOne: false
            referencedRelation: "checklist_items"
            referencedColumns: ["id"]
          },
        ]
      }
      communities: {
        Row: {
          academic_unit_id: string | null
          allow_member_discussions: boolean
          allow_member_posts: boolean
          archived_at: string | null
          campus_id: string | null
          class_section: string | null
          cohort_id: string | null
          course_id: string | null
          created_at: string
          description: string | null
          discipline_id: string | null
          id: string
          is_official: boolean
          is_verified: boolean
          member_count: number
          name: string
          period_number: number | null
          semester_label: string | null
          status: string
          type: Database["public"]["Enums"]["community_type"]
          university_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_unit_id?: string | null
          allow_member_discussions?: boolean
          allow_member_posts?: boolean
          archived_at?: string | null
          campus_id?: string | null
          class_section?: string | null
          cohort_id?: string | null
          course_id?: string | null
          created_at?: string
          description?: string | null
          discipline_id?: string | null
          id?: string
          is_official?: boolean
          is_verified?: boolean
          member_count?: number
          name: string
          period_number?: number | null
          semester_label?: string | null
          status?: string
          type: Database["public"]["Enums"]["community_type"]
          university_id?: string | null
          updated_at?: string
        }
        Update: {
          academic_unit_id?: string | null
          allow_member_discussions?: boolean
          allow_member_posts?: boolean
          archived_at?: string | null
          campus_id?: string | null
          class_section?: string | null
          cohort_id?: string | null
          course_id?: string | null
          created_at?: string
          description?: string | null
          discipline_id?: string | null
          id?: string
          is_official?: boolean
          is_verified?: boolean
          member_count?: number
          name?: string
          period_number?: number | null
          semester_label?: string | null
          status?: string
          type?: Database["public"]["Enums"]["community_type"]
          university_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "communities_academic_unit_id_fkey"
            columns: ["academic_unit_id"]
            isOneToOne: false
            referencedRelation: "academic_units"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communities_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communities_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "academic_cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communities_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communities_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "institution_disciplines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communities_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      community_admins: {
        Row: {
          community_id: string
          created_at: string
          id: string
          role: Database["public"]["Enums"]["community_admin_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          community_id: string
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["community_admin_role"]
          user_id: string
        }
        Update: {
          community_id?: string
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["community_admin_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_admins_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      community_members: {
        Row: {
          community_id: string
          id: string
          joined_at: string
          role: Database["public"]["Enums"]["community_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          community_id: string
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["community_role"]
          user_id: string
        }
        Update: {
          community_id?: string
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["community_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_members_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      community_messages: {
        Row: {
          community_id: string
          content: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          community_id: string
          content: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          community_id?: string
          content?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_messages_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      community_settings: {
        Row: {
          announcements_enabled: boolean
          chat_enabled: boolean
          community_id: string
          discussions_enabled: boolean
          events_enabled: boolean
          news_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          announcements_enabled?: boolean
          chat_enabled?: boolean
          community_id: string
          discussions_enabled?: boolean
          events_enabled?: boolean
          news_enabled?: boolean
          updated_at?: string
        }
        Update: {
          announcements_enabled?: boolean
          chat_enabled?: boolean
          community_id?: string
          discussions_enabled?: boolean
          events_enabled?: boolean
          news_enabled?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_settings_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: true
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      course_periods: {
        Row: {
          course_id: string
          created_at: string
          id: string
          name: string | null
          number: number
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          name?: string | null
          number: number
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          name?: string | null
          number?: number
        }
        Relationships: [
          {
            foreignKeyName: "course_periods_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          academic_unit_id: string | null
          area: string | null
          campus_id: string
          created_at: string
          created_by: string | null
          degree: string
          id: string
          name: string
          name_key: string | null
          total_periods: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_unit_id?: string | null
          area?: string | null
          campus_id: string
          created_at?: string
          created_by?: string | null
          degree?: string
          id?: string
          name: string
          name_key?: string | null
          total_periods?: number | null
          updated_at?: string
        }
        Update: {
          academic_unit_id?: string | null
          area?: string | null
          campus_id?: string
          created_at?: string
          created_by?: string | null
          degree?: string
          id?: string
          name?: string
          name_key?: string | null
          total_periods?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_academic_unit_id_fkey"
            columns: ["academic_unit_id"]
            isOneToOne: false
            referencedRelation: "academic_units"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
      direct_messages: {
        Row: {
          audio_duration: number | null
          audio_url: string | null
          content: string
          created_at: string
          id: string
          read_at: string | null
          receiver_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          audio_duration?: number | null
          audio_url?: string | null
          content?: string
          created_at?: string
          id?: string
          read_at?: string | null
          receiver_id: string
          sender_id: string
        }
        Update: {
          audio_duration?: number | null
          audio_url?: string | null
          content?: string
          created_at?: string
          id?: string
          read_at?: string | null
          receiver_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      discipline_community_messages: {
        Row: {
          content: string
          created_at: string
          discipline_code: string
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          discipline_code: string
          id?: string
          user_id?: string | null
        }
        Update: {
          content?: string
          created_at?: string
          discipline_code?: string
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "discipline_community_messages_profile_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      discipline_enrollments: {
        Row: {
          archived_at: string | null
          discipline_id: string
          enrolled_at: string
          id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          discipline_id: string
          enrolled_at?: string
          id?: string
          status?: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          discipline_id?: string
          enrolled_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "discipline_enrollments_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "institution_disciplines"
            referencedColumns: ["id"]
          },
        ]
      }
      discipline_schedules: {
        Row: {
          day_of_week: number
          discipline_id: string
          end_time: string
          id: string
          room: string | null
          start_time: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          day_of_week: number
          discipline_id: string
          end_time: string
          id?: string
          room?: string | null
          start_time: string
          user_id: string
        }
        Update: {
          day_of_week?: number
          discipline_id?: string
          end_time?: string
          id?: string
          room?: string | null
          start_time?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "discipline_schedules_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
        ]
      }
      disciplines: {
        Row: {
          archived: boolean | null
          code: string | null
          color: string | null
          created_at: string
          current_grade: number | null
          id: string
          is_extra_course: boolean | null
          name: string
          professor: string | null
          semester_label: string | null
          semester_number: number | null
          subject_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean | null
          code?: string | null
          color?: string | null
          created_at?: string
          current_grade?: number | null
          id?: string
          is_extra_course?: boolean | null
          name: string
          professor?: string | null
          semester_label?: string | null
          semester_number?: number | null
          subject_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          archived?: boolean | null
          code?: string | null
          color?: string | null
          created_at?: string
          current_grade?: number | null
          id?: string
          is_extra_course?: boolean | null
          name?: string
          professor?: string | null
          semester_label?: string | null
          semester_number?: number | null
          subject_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "disciplines_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      extra_courses: {
        Row: {
          certificate_url: string | null
          completed_at: string | null
          created_at: string
          id: string
          institution: string | null
          name: string
          notes: string | null
          status: string
          updated_at: string
          user_id: string
          workload_hours: number | null
        }
        ComputedFields: never
        Insert: {
          certificate_url?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          institution?: string | null
          name: string
          notes?: string | null
          status?: string
          updated_at?: string
          user_id: string
          workload_hours?: number | null
        }
        Update: {
          certificate_url?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          institution?: string | null
          name?: string
          notes?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          workload_hours?: number | null
        }
        Relationships: []
      }
      feedbacks: {
        Row: {
          category: string
          created_at: string
          email: string | null
          id: string
          is_anonymous: boolean | null
          media_url: string | null
          message: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          email?: string | null
          id?: string
          is_anonymous?: boolean | null
          media_url?: string | null
          message: string
          user_id?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          email?: string | null
          id?: string
          is_anonymous?: boolean | null
          media_url?: string | null
          message?: string
          user_id?: string | null
        }
        Relationships: []
      }
      followers: {
        Row: {
          created_at: string | null
          follower_id: string | null
          following_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          follower_id?: string | null
          following_id?: string | null
          id?: string
        }
        Update: {
          created_at?: string | null
          follower_id?: string | null
          following_id?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "followers_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "followers_following_id_fkey"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
          id?: string
        }
        Relationships: []
      }
      institution_disciplines: {
        Row: {
          class_section: string | null
          code: string | null
          course_id: string
          created_at: string
          dedup_key: string | null
          id: string
          name: string
          professor: string | null
          semester_label: string
          shift: string | null
        }
        ComputedFields: never
        Insert: {
          class_section?: string | null
          code?: string | null
          course_id: string
          created_at?: string
          dedup_key?: never
          id?: string
          name: string
          professor?: string | null
          semester_label: string
          shift?: string | null
        }
        Update: {
          class_section?: string | null
          code?: string | null
          course_id?: string
          created_at?: string
          dedup_key?: never
          id?: string
          name?: string
          professor?: string | null
          semester_label?: string
          shift?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_disciplines_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      library_room_reports: {
        Row: {
          created_at: string
          id: string
          note: string | null
          room_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          room_id: string
          status: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          room_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "library_room_reports_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "library_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      library_rooms: {
        Row: {
          campus_id: string | null
          capacity: number
          created_at: string
          description: string | null
          floor: string | null
          has_power: boolean
          has_whiteboard: boolean
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campus_id?: string | null
          capacity?: number
          created_at?: string
          description?: string | null
          floor?: string | null
          has_power?: boolean
          has_whiteboard?: boolean
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          campus_id?: string | null
          capacity?: number
          created_at?: string
          description?: string | null
          floor?: string | null
          has_power?: boolean
          has_whiteboard?: boolean
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "library_rooms_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_favorites: {
        Row: {
          created_at: string
          listing_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_favorites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_photos: {
        Row: {
          id: string
          listing_id: string
          ordem: number
          url: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          listing_id: string
          ordem?: number
          url: string
        }
        Update: {
          id?: string
          listing_id?: string
          ordem?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_photos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_reports: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          motivo: string
          reporter_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          motivo: string
          reporter_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          motivo?: string
          reporter_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_reports_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_view_marks: {
        Row: {
          dia: string
          listing_id: string
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          dia?: string
          listing_id: string
          viewer_id: string
        }
        Update: {
          dia?: string
          listing_id?: string
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_view_marks_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          categoria: string | null
          condicao: string | null
          created_at: string
          descricao: string | null
          id: string
          is_active: boolean
          modalidade: string | null
          prazo_entrega: string | null
          preco: number | null
          shop_id: string
          tipo: string
          titulo: string
          university_id: string | null
          updated_at: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          condicao?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          is_active?: boolean
          modalidade?: string | null
          prazo_entrega?: string | null
          preco?: number | null
          shop_id: string
          tipo: string
          titulo: string
          university_id?: string | null
          updated_at?: string
          view_count?: number
        }
        Update: {
          categoria?: string | null
          condicao?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          is_active?: boolean
          modalidade?: string | null
          prazo_entrega?: string | null
          preco?: number | null
          shop_id?: string
          tipo?: string
          titulo?: string
          university_id?: string | null
          updated_at?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "listings_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      materials: {
        Row: {
          created_at: string
          discipline_id: string
          file_path: string | null
          id: string
          title: string
          type: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discipline_id: string
          file_path?: string | null
          id?: string
          title: string
          type: string
          url?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          discipline_id?: string
          file_path?: string | null
          id?: string
          title?: string
          type?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "materials_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
        ]
      }
      news_channel_members: {
        Row: {
          channel_id: string
          created_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel_id: string
          created_at?: string
          role?: string
          user_id: string
        }
        Update: {
          channel_id?: string
          created_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_channel_members_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "news_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      news_channels: {
        Row: {
          accent_color: string | null
          banner_url: string | null
          campus_id: string | null
          category: string | null
          course_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          editorial_line: string | null
          handle: string | null
          icon: string | null
          id: string
          is_active: boolean
          logo_url: string | null
          member_count: number
          name: string
          purpose: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          scope: Database["public"]["Enums"]["news_channel_scope"]
          status: string
          team_note: string | null
          terms_accepted_at: string | null
          university_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          banner_url?: string | null
          campus_id?: string | null
          category?: string | null
          course_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          editorial_line?: string | null
          handle?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          logo_url?: string | null
          member_count?: number
          name: string
          purpose?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scope?: Database["public"]["Enums"]["news_channel_scope"]
          status?: string
          team_note?: string | null
          terms_accepted_at?: string | null
          university_id?: string | null
          updated_at?: string
        }
        Update: {
          accent_color?: string | null
          banner_url?: string | null
          campus_id?: string | null
          category?: string | null
          course_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          editorial_line?: string | null
          handle?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          logo_url?: string | null
          member_count?: number
          name?: string
          purpose?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scope?: Database["public"]["Enums"]["news_channel_scope"]
          status?: string
          team_note?: string | null
          terms_accepted_at?: string | null
          university_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_channels_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "news_channels_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "news_channels_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      news_post_likes: {
        Row: {
          created_at: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "news_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      news_posts: {
        Row: {
          author_id: string
          category: string | null
          channel_id: string
          content: string
          cover_url: string | null
          created_at: string
          id: string
          like_count: number
          link_url: string | null
          pinned: boolean
          published_at: string
          read_minutes: number
          status: string
          subtitle: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          category?: string | null
          channel_id: string
          content: string
          cover_url?: string | null
          created_at?: string
          id?: string
          like_count?: number
          link_url?: string | null
          pinned?: boolean
          published_at?: string
          read_minutes?: number
          status?: string
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          category?: string | null
          channel_id?: string
          content?: string
          cover_url?: string | null
          created_at?: string
          id?: string
          like_count?: number
          link_url?: string | null
          pinned?: boolean
          published_at?: string
          read_minutes?: number
          status?: string
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_posts_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "news_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      news_subscriptions: {
        Row: {
          channel_id: string
          subscribed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel_id: string
          subscribed_at?: string
          user_id: string
        }
        Update: {
          channel_id?: string
          subscribed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_subscriptions_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "news_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          content: string | null
          created_at: string
          discipline_id: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          discipline_id: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string
          discipline_id?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          content: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          title: string
          type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          title: string
          type?: string | null
          user_id?: string | null
        }
        Update: {
          content?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          title?: string
          type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      post_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          post_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          post_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          post_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "trending_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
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
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "trending_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_poll_votes: {
        Row: {
          created_at: string
          id: string
          option_index: number
          poll_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          option_index: number
          poll_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          option_index?: number
          poll_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "post_polls"
            referencedColumns: ["id"]
          },
        ]
      }
      post_polls: {
        Row: {
          created_at: string
          id: string
          options: NonNullable<Json>
          post_id: string
          question: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          options: NonNullable<Json>
          post_id: string
          question: string
        }
        Update: {
          created_at?: string
          id?: string
          options?: NonNullable<Json>
          post_id?: string
          question?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_polls_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_polls_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "trending_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_reports: {
        Row: {
          created_at: string
          id: string
          post_id: string
          reason: string
          reporter_id: string
          status: Database["public"]["Enums"]["report_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          reason: string
          reporter_id: string
          status?: Database["public"]["Enums"]["report_status"]
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          reason?: string
          reporter_id?: string
          status?: Database["public"]["Enums"]["report_status"]
        }
        Relationships: [
          {
            foreignKeyName: "post_reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "trending_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          category: string | null
          community_id: string | null
          content: string
          created_at: string
          document_url: string | null
          event_at: string | null
          event_location: string | null
          id: string
          is_sold: boolean | null
          link_url: string | null
          media_type: string
          media_url: string | null
          media_urls: string[] | null
          original_price: number | null
          price: number | null
          tag: string | null
          title: string | null
          university_id: string | null
          updated_at: string
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          community_id?: string | null
          content: string
          created_at?: string
          document_url?: string | null
          event_at?: string | null
          event_location?: string | null
          id?: string
          is_sold?: boolean | null
          link_url?: string | null
          media_type?: string
          media_url?: string | null
          media_urls?: string[] | null
          original_price?: number | null
          price?: number | null
          tag?: string | null
          title?: string | null
          university_id?: string | null
          updated_at?: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          category?: string | null
          community_id?: string | null
          content?: string
          created_at?: string
          document_url?: string | null
          event_at?: string | null
          event_location?: string | null
          id?: string
          is_sold?: boolean | null
          link_url?: string | null
          media_type?: string
          media_url?: string | null
          media_urls?: string[] | null
          original_price?: number | null
          price?: number | null
          tag?: string | null
          title?: string | null
          university_id?: string | null
          updated_at?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          academic_unit_id: string | null
          avatar_url: string | null
          bio: string | null
          campus_id: string | null
          career_goal: string | null
          class_section: string | null
          codename: string | null
          codename_updated_at: string | null
          cohort_id: string | null
          course: string | null
          course_id: string | null
          created_at: string
          current_period: number | null
          current_semester_label: string | null
          display_name: string | null
          entry_semester: string | null
          full_name: string | null
          hide_name: boolean
          id: string
          is_anonymous: boolean | null
          is_banned: boolean | null
          is_public: boolean | null
          notification_email: boolean | null
          notification_end_time: string | null
          notification_frequency: string | null
          notification_push: boolean | null
          notification_start_time: string | null
          notification_volume: number | null
          portfolio_url: string | null
          privacy_dm: string
          privacy_posts: string
          privacy_profile: string
          semester: number | null
          semester_end: string | null
          semester_start: string | null
          social_links: Json | null
          study_plans: string | null
          university: string | null
          university_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          academic_unit_id?: string | null
          avatar_url?: string | null
          bio?: string | null
          campus_id?: string | null
          career_goal?: string | null
          class_section?: string | null
          codename?: string | null
          codename_updated_at?: string | null
          cohort_id?: string | null
          course?: string | null
          course_id?: string | null
          created_at?: string
          current_period?: number | null
          current_semester_label?: string | null
          display_name?: string | null
          entry_semester?: string | null
          full_name?: string | null
          hide_name?: boolean
          id?: string
          is_anonymous?: boolean | null
          is_banned?: boolean | null
          is_public?: boolean | null
          notification_email?: boolean | null
          notification_end_time?: string | null
          notification_frequency?: string | null
          notification_push?: boolean | null
          notification_start_time?: string | null
          notification_volume?: number | null
          portfolio_url?: string | null
          privacy_dm?: string
          privacy_posts?: string
          privacy_profile?: string
          semester?: number | null
          semester_end?: string | null
          semester_start?: string | null
          social_links?: Json | null
          study_plans?: string | null
          university?: string | null
          university_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          academic_unit_id?: string | null
          avatar_url?: string | null
          bio?: string | null
          campus_id?: string | null
          career_goal?: string | null
          class_section?: string | null
          codename?: string | null
          codename_updated_at?: string | null
          cohort_id?: string | null
          course?: string | null
          course_id?: string | null
          created_at?: string
          current_period?: number | null
          current_semester_label?: string | null
          display_name?: string | null
          entry_semester?: string | null
          full_name?: string | null
          hide_name?: boolean
          id?: string
          is_anonymous?: boolean | null
          is_banned?: boolean | null
          is_public?: boolean | null
          notification_email?: boolean | null
          notification_end_time?: string | null
          notification_frequency?: string | null
          notification_push?: boolean | null
          notification_start_time?: string | null
          notification_volume?: number | null
          portfolio_url?: string | null
          privacy_dm?: string
          privacy_posts?: string
          privacy_profile?: string
          semester?: number | null
          semester_end?: string | null
          semester_start?: string | null
          social_links?: Json | null
          study_plans?: string | null
          university?: string | null
          university_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_academic_unit_id_fkey"
            columns: ["academic_unit_id"]
            isOneToOne: false
            referencedRelation: "academic_units"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "academic_cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      reminders: {
        Row: {
          completed: boolean | null
          created_at: string
          discipline_id: string | null
          due_date: string
          id: string
          scholarship_call_id: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean | null
          created_at?: string
          discipline_id?: string | null
          due_date: string
          id?: string
          scholarship_call_id?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string
          discipline_id?: string | null
          due_date?: string
          id?: string
          scholarship_call_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reminders_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reminders_scholarship_call_id_fkey"
            columns: ["scholarship_call_id"]
            isOneToOne: false
            referencedRelation: "scholarship_calls"
            referencedColumns: ["id"]
          },
        ]
      }
      ru_crowdsource_reports: {
        Row: {
          campus_id: string | null
          created_at: string | null
          id: string
          latitude: number | null
          longitude: number | null
          reported_status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          campus_id?: string | null
          created_at?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          reported_status: string
          user_id?: string | null
        }
        Update: {
          campus_id?: string | null
          created_at?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          reported_status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ru_crowdsource_reports_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ru_crowdsource_reports_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ru_exceptions: {
        Row: {
          campus_id: string | null
          created_at: string | null
          created_by: string | null
          end_time: string | null
          exception_date: string
          id: string
          is_closed: boolean | null
          meal: string | null
          reason: string | null
          start_time: string | null
        }
        ComputedFields: never
        Insert: {
          campus_id?: string | null
          created_at?: string | null
          created_by?: string | null
          end_time?: string | null
          exception_date: string
          id?: string
          is_closed?: boolean | null
          meal?: string | null
          reason?: string | null
          start_time?: string | null
        }
        Update: {
          campus_id?: string | null
          created_at?: string | null
          created_by?: string | null
          end_time?: string | null
          exception_date?: string
          id?: string
          is_closed?: boolean | null
          meal?: string | null
          reason?: string | null
          start_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ru_exceptions_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ru_exceptions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ru_menus: {
        Row: {
          confirmations: number
          created_at: string
          detected_date: string | null
          detected_meal: string | null
          duplicate_of: string | null
          id: string
          is_official: boolean
          items: NonNullable<Json>
          meal: Database["public"]["Enums"]["ru_meal"]
          nutrition: Json | null
          nutrition_source: string | null
          photo_hash: string | null
          photo_url: string | null
          raw_text: string | null
          restaurant_id: string
          service_date: string
          submitted_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confirmations?: number
          created_at?: string
          detected_date?: string | null
          detected_meal?: string | null
          duplicate_of?: string | null
          id?: string
          is_official?: boolean
          items?: NonNullable<Json>
          meal?: Database["public"]["Enums"]["ru_meal"]
          nutrition?: Json | null
          nutrition_source?: string | null
          photo_hash?: string | null
          photo_url?: string | null
          raw_text?: string | null
          restaurant_id: string
          service_date?: string
          submitted_by?: string | null
          updated_at?: string
        }
        Update: {
          confirmations?: number
          created_at?: string
          detected_date?: string | null
          detected_meal?: string | null
          duplicate_of?: string | null
          id?: string
          is_official?: boolean
          items?: NonNullable<Json>
          meal?: Database["public"]["Enums"]["ru_meal"]
          nutrition?: Json | null
          nutrition_source?: string | null
          photo_hash?: string | null
          photo_url?: string | null
          raw_text?: string | null
          restaurant_id?: string
          service_date?: string
          submitted_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ru_menus_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "ru_menus"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ru_menus_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "ru_restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      ru_notices: {
        Row: {
          active: boolean
          body: string | null
          created_at: string
          created_by: string | null
          id: string
          restaurant_id: string
          severity: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          body?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          restaurant_id: string
          severity?: string
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          body?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          restaurant_id?: string
          severity?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ru_notices_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "ru_restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      ru_queue_reports: {
        Row: {
          created_at: string
          distance_meters: number
          id: string
          latitude: number
          level: Database["public"]["Enums"]["ru_queue_level"]
          longitude: number
          restaurant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          distance_meters: number
          id?: string
          latitude: number
          level: Database["public"]["Enums"]["ru_queue_level"]
          longitude: number
          restaurant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          distance_meters?: number
          id?: string
          latitude?: number
          level?: Database["public"]["Enums"]["ru_queue_level"]
          longitude?: number
          restaurant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ru_queue_reports_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "ru_restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      ru_ratings: {
        Row: {
          cleanliness: number | null
          created_at: string
          food: number | null
          id: string
          restaurant_id: string
          service: number | null
          service_date: string
          updated_at: string
          user_id: string
          waiting: number | null
        }
        ComputedFields: never
        Insert: {
          cleanliness?: number | null
          created_at?: string
          food?: number | null
          id?: string
          restaurant_id: string
          service?: number | null
          service_date?: string
          updated_at?: string
          user_id: string
          waiting?: number | null
        }
        Update: {
          cleanliness?: number | null
          created_at?: string
          food?: number | null
          id?: string
          restaurant_id?: string
          service?: number | null
          service_date?: string
          updated_at?: string
          user_id?: string
          waiting?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ru_ratings_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "ru_restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      ru_restaurants: {
        Row: {
          campus_id: string | null
          closed_reason: string | null
          created_at: string
          description: string | null
          dinner_end: string | null
          dinner_start: string | null
          id: string
          is_open: boolean
          latitude: number
          longitude: number
          lunch_end: string | null
          lunch_start: string | null
          name: string
          notice: string | null
          radius_meters: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campus_id?: string | null
          closed_reason?: string | null
          created_at?: string
          description?: string | null
          dinner_end?: string | null
          dinner_start?: string | null
          id?: string
          is_open?: boolean
          latitude: number
          longitude: number
          lunch_end?: string | null
          lunch_start?: string | null
          name: string
          notice?: string | null
          radius_meters?: number
          updated_at?: string
        }
        Update: {
          campus_id?: string | null
          closed_reason?: string | null
          created_at?: string
          description?: string | null
          dinner_end?: string | null
          dinner_start?: string | null
          id?: string
          is_open?: boolean
          latitude?: number
          longitude?: number
          lunch_end?: string | null
          lunch_start?: string | null
          name?: string
          notice?: string | null
          radius_meters?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ru_restaurants_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
      ru_schedules: {
        Row: {
          campus_id: string | null
          day_of_week: number
          end_time: string
          id: string
          meal: string
          start_time: string
        }
        ComputedFields: never
        Insert: {
          campus_id?: string | null
          day_of_week: number
          end_time: string
          id?: string
          meal: string
          start_time: string
        }
        Update: {
          campus_id?: string | null
          day_of_week?: number
          end_time?: string
          id?: string
          meal?: string
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "ru_schedules_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
      ru_status_reports: {
        Row: {
          campus_id: string | null
          created_at: string
          estimated_minutes: number
          id: string
          status_level: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campus_id?: string | null
          created_at?: string
          estimated_minutes?: number
          id?: string
          status_level: string
          user_id: string
        }
        Update: {
          campus_id?: string | null
          created_at?: string
          estimated_minutes?: number
          id?: string
          status_level?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ru_status_reports_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_posts: {
        Row: {
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          post_id: string
          user_id: string
        }
        Update: {
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_posts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_posts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "trending_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      scholarship_calls: {
        Row: {
          campus_id: string | null
          courses: string[]
          created_at: string
          created_by: string | null
          deadline: string | null
          description: string | null
          id: string
          is_active: boolean
          kind: string
          official_url: string | null
          organization: string | null
          stipend: number | null
          title: string
          university_id: string | null
          updated_at: string
          workload_hours: number | null
        }
        ComputedFields: never
        Insert: {
          campus_id?: string | null
          courses?: string[]
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          official_url?: string | null
          organization?: string | null
          stipend?: number | null
          title: string
          university_id?: string | null
          updated_at?: string
          workload_hours?: number | null
        }
        Update: {
          campus_id?: string | null
          courses?: string[]
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          official_url?: string | null
          organization?: string | null
          stipend?: number | null
          title?: string
          university_id?: string | null
          updated_at?: string
          workload_hours?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "scholarship_calls_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scholarship_calls_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      scholarship_saves: {
        Row: {
          call_id: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          call_id: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          call_id?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scholarship_saves_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: false
            referencedRelation: "scholarship_calls"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_followers: {
        Row: {
          created_at: string
          shop_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          shop_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          shop_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_followers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shops: {
        Row: {
          banner_url: string | null
          bio: string | null
          created_at: string
          forma_pagamento: string[]
          id: string
          is_active: boolean
          is_open: boolean
          is_verified: boolean
          logo_url: string | null
          nome: string
          owner_user_id: string
          tipo: string
          university_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          forma_pagamento?: string[]
          id?: string
          is_active?: boolean
          is_open?: boolean
          is_verified?: boolean
          logo_url?: string | null
          nome: string
          owner_user_id: string
          tipo: string
          university_id?: string | null
          updated_at?: string
        }
        Update: {
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          forma_pagamento?: string[]
          id?: string
          is_active?: boolean
          is_open?: boolean
          is_verified?: boolean
          logo_url?: string | null
          nome?: string
          owner_user_id?: string
          tipo?: string
          university_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shops_university_id_fkey"
            columns: ["university_id"]
            isOneToOne: false
            referencedRelation: "universities"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          code: string | null
          course_id: string
          created_at: string
          id: string
          name: string
          period_number: number | null
          syllabus: string | null
          updated_at: string
          workload_hours: number | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          course_id: string
          created_at?: string
          id?: string
          name: string
          period_number?: number | null
          syllabus?: string | null
          updated_at?: string
          workload_hours?: number | null
        }
        Update: {
          code?: string | null
          course_id?: string
          created_at?: string
          id?: string
          name?: string
          period_number?: number | null
          syllabus?: string | null
          updated_at?: string
          workload_hours?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "subjects_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_departures: {
        Row: {
          created_at: string
          departure_time: string
          id: string
          route_id: string
          stop_id: string | null
          updated_at: string
          weekdays: number[]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          departure_time: string
          id?: string
          route_id: string
          stop_id?: string | null
          updated_at?: string
          weekdays?: number[]
        }
        Update: {
          created_at?: string
          departure_time?: string
          id?: string
          route_id?: string
          stop_id?: string | null
          updated_at?: string
          weekdays?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "transport_departures_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "transport_routes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transport_departures_stop_id_fkey"
            columns: ["stop_id"]
            isOneToOne: false
            referencedRelation: "transport_stops"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_live_locations: {
        Row: {
          created_at: string | null
          heading: number | null
          id: string
          latitude: number
          longitude: number
          route_id: string | null
          speed: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          heading?: number | null
          id?: string
          latitude: number
          longitude: number
          route_id?: string | null
          speed?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          heading?: number | null
          id?: string
          latitude?: number
          longitude?: number
          route_id?: string | null
          speed?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transport_live_locations_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "transport_routes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transport_live_locations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      transport_reports: {
        Row: {
          created_at: string
          delay_minutes: number | null
          id: string
          note: string | null
          route_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delay_minutes?: number | null
          id?: string
          note?: string | null
          route_id: string
          status: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          delay_minutes?: number | null
          id?: string
          note?: string | null
          route_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transport_reports_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "transport_routes"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_routes: {
        Row: {
          campus_id: string | null
          color: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          route_color: string | null
          route_path: Json | null
          type: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campus_id?: string | null
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          route_color?: string | null
          route_path?: Json | null
          type?: string | null
          updated_at?: string
        }
        Update: {
          campus_id?: string | null
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          route_color?: string | null
          route_path?: Json | null
          type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transport_routes_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_stops: {
        Row: {
          created_at: string
          id: string
          latitude: number | null
          longitude: number | null
          name: string
          position: number
          route_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
          position?: number
          route_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
          position?: number
          route_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transport_stops_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "transport_routes"
            referencedColumns: ["id"]
          },
        ]
      }
      universities: {
        Row: {
          acronym: string
          city: string | null
          created_at: string
          created_by: string | null
          id: string
          is_verified: boolean
          kind: string
          logo_url: string | null
          name: string
          name_key: string | null
          state: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          acronym: string
          city?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_verified?: boolean
          kind?: string
          logo_url?: string | null
          name: string
          name_key?: string | null
          state: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          acronym?: string
          city?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_verified?: boolean
          kind?: string
          logo_url?: string | null
          name?: string
          name_key?: string | null
          state?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      weekly_goals: {
        Row: {
          completed: boolean
          created_at: string
          id: string
          progress: number
          target: number
          title: string
          updated_at: string
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          id?: string
          progress?: number
          target?: number
          title: string
          updated_at?: string
          user_id: string
          week_start?: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          id?: string
          progress?: number
          target?: number
          title?: string
          updated_at?: string
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      trending_posts: {
        Row: {
          comments_count: number | null
          content: string | null
          created_at: string | null
          engagement_score: number | null
          id: string | null
          likes_count: number | null
          media_url: string | null
          tag: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          comments_count?: never
          content?: string | null
          created_at?: string | null
          engagement_score?: never
          id?: string | null
          likes_count?: never
          media_url?: string | null
          tag?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          comments_count?: never
          content?: string | null
          created_at?: string | null
          engagement_score?: never
          id?: string | null
          likes_count?: never
          media_url?: string | null
          tag?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      delete_own_account: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      },
      get_post_engagement_counts: {
        Args: { _post_ids: string[] }
        Returns: {
          post_id: string
          likes_count: number
          comments_count: number
        }[]
      },
      add_scholarship_reminder: { Args: { _call_id: string }; Returns: string }
      admin_scholarship_interest: {
        Args: Record<PropertyKey, never>
        Returns: {
          call_id: string
          saves: number
        }[]
      }
      apply_atestado_import: {
        Args: {
          _campus_id: string
          _course_id: string
          _current_period: number
          _disciplines: Json
          _import_id: string
          _semester_label: string
          _university_id: string
        }
        Returns: {
          community_id: string
          community_name: string
        }[]
      }
      assign_course_to_academic_unit: {
        Args: { _academic_unit_id: string; _course_id: string }
        Returns: boolean
      }
      campus_in_my_university: { Args: { _campus: string }; Returns: boolean }
      can_dm_user: {
        Args: { _receiver: string; _sender: string }
        Returns: boolean
      }
      can_publish_news:
        | { Args: { _channel: string; _user: string }; Returns: boolean }
        | { Args: { _channel_id: string }; Returns: boolean }
      can_view_user_posts: {
        Args: { _author: string; _viewer: string }
        Returns: boolean
      }
      course_in_my_university: { Args: { _course: string }; Returns: boolean }
      edu_norm: { Args: { _t: string }; Returns: string }
      find_or_create_academic_unit: {
        Args: {
          _acronym?: string
          _campus_id: string
          _description?: string
          _name: string
        }
        Returns: string
      }
      find_or_create_campus: {
        Args: { _city?: string; _name: string; _university_id: string }
        Returns: string
      }
      find_or_create_class_community: {
        Args: {
          _class_section: string
          _course_id: string
          _period_number: number
          _semester_label: string
        }
        Returns: string
      }
      find_or_create_course: {
        Args: {
          _campus_id: string
          _degree?: string
          _name: string
          _total_periods?: number
        }
        Returns: string
      }
      find_or_create_discipline_community: {
        Args: { _discipline_id: string }
        Returns: string
      }
      find_or_create_university: {
        Args: {
          _acronym?: string
          _city?: string
          _name: string
          _state?: string
        }
        Returns: string
      }
      get_academic_units_by_campus: {
        Args: { _campus_id: string }
        Returns: {
          acronym: string
          campus_id: string
          id: string
          name: string
        }[]
      }
      get_announcement_poll_totals: {
        Args: { _announcement_id: string }
        Returns: {
          option_index: number
          votes: number
        }[]
      }
      get_course_academic_context: {
        Args: { _course_id: string }
        Returns: {
          academic_unit_id: string
          academic_unit_name: string
          campus_id: string
          campus_name: string
          course_id: string
          course_name: string
          university_acronym: string
          university_id: string
          university_name: string
        }[]
      }
      get_courses_by_academic_unit: {
        Args: { _academic_unit_id: string }
        Returns: {
          academic_unit_id: string
          campus_id: string
          degree: string
          id: string
          name: string
        }[]
      }
      get_my_conversations: {
        Args: { _limit?: number; _offset?: number }
        Returns: {
          last_message: string
          last_message_at: string
          unread_count: number
          user_id: string
        }[]
      }
      get_post_poll_totals: {
        Args: { _poll_id: string }
        Returns: {
          option_index: number
          votes: number
        }[]
      }
      get_shop_favorite_totals: {
        Args: { _shop_id: string }
        Returns: {
          favorite_count: number
          listing_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      invite_news_writer: {
        Args: { _channel_id: string; _target_user_id: string }
        Returns: undefined
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_community_member: {
        Args: { _community_id: string; _user_id: string }
        Returns: boolean
      }
      is_following: {
        Args: { _follower: string; _following: string }
        Returns: boolean
      }
      is_news_channel_editor:
        | { Args: { _channel: string; _user: string }; Returns: boolean }
        | { Args: { _channel_id: string }; Returns: boolean }
      is_news_channel_member: {
        Args: { _channel_id: string; _user_id: string }
        Returns: boolean
      }
      is_user_banned: { Args: { _user_id: string }; Returns: boolean }
      my_university_id: { Args: Record<PropertyKey, never>; Returns: string }
      owns_discipline_code: {
        Args: { _code: string; _user_id: string }
        Returns: boolean
      }
      register_listing_view: {
        Args: { _listing_id: string }
        Returns: undefined
      }
      resolve_moderation_report: {
        Args: { _kind: string; _remove: boolean; _report_id: string }
        Returns: undefined
      }
      restaurant_in_my_university: {
        Args: { _restaurant: string }
        Returns: boolean
      }
      review_journal: {
        Args: { _channel_id: string; _note?: string; _status: string }
        Returns: undefined
      }
      route_in_my_university: { Args: { _route: string }; Returns: boolean }
      ru_distance_meters: {
        Args: { _lat1: number; _lat2: number; _lon1: number; _lon2: number }
        Returns: number
      }
      ru_find_menu_by_hash: {
        Args: { _photo_hash: string; _restaurant_id: string }
        Returns: {
          confirmations: number
          id: string
          items: Json
          meal: Database["public"]["Enums"]["ru_meal"]
          nutrition: Json
          raw_text: string
          service_date: string
        }[]
      }
      ru_peak_hours: {
        Args: { _restaurant_id: string }
        Returns: {
          avg_score: number
          hour: number
          reports: number
        }[]
      }
      ru_queue_status: {
        Args: { _restaurant_id: string }
        Returns: {
          confidence: string
          last_report_at: string
          level: Database["public"]["Enums"]["ru_queue_level"]
          sample_size: number
          score: number
        }[]
      }
      ru_rating_summary: {
        Args: { _restaurant_id: string }
        Returns: {
          cleanliness: number
          food: number
          service: number
          total: number
          waiting: number
        }[]
      }
      ru_recent_levels: {
        Args: { _limit?: number; _restaurant_id: string }
        Returns: {
          created_at: string
          level: Database["public"]["Enums"]["ru_queue_level"]
        }[]
      }
      ru_submit_menu: {
        Args: {
          _detected_date?: string
          _detected_meal?: string
          _items: Json
          _meal: Database["public"]["Enums"]["ru_meal"]
          _nutrition: Json
          _photo_hash: string
          _photo_url: string
          _raw_text: string
          _restaurant_id: string
          _service_date: string
        }
        Returns: {
          confirmations: number
          menu_id: string
          was_duplicate: boolean
        }[]
      }
      same_university: { Args: { _a: string; _b: string }; Returns: boolean }
      shares_institution: { Args: { _a: string; _b: string }; Returns: boolean }
      shop_follower_count: { Args: { _shop_id: string }; Returns: number }
    }
    Enums: {
      app_role:
        | "admin"
        | "moderator"
        | "user"
        | "channel_admin"
        | "student_verified"
        | "professor"
        | "university_official"
        | "company"
        | "library"
        | "ru"
        | "project"
      community_admin_role: "owner" | "admin" | "moderator" | "editor"
      community_role: "member" | "moderator" | "admin"
      community_type:
        | "university"
        | "campus"
        | "course"
        | "period"
        | "class"
        | "discipline"
        | "academic_unit"
      news_channel_scope: "global" | "university" | "campus" | "course"
      report_status: "pending" | "reviewed" | "resolved" | "dismissed"
      ru_meal: "lunch" | "dinner"
      ru_queue_level: "none" | "small" | "medium" | "large"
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
      app_role: [
        "admin",
        "moderator",
        "user",
        "channel_admin",
        "student_verified",
        "professor",
        "university_official",
        "company",
        "library",
        "ru",
        "project",
      ],
      community_admin_role: ["owner", "admin", "moderator", "editor"],
      community_role: ["member", "moderator", "admin"],
      community_type: [
        "university",
        "campus",
        "course",
        "period",
        "class",
        "discipline",
        "academic_unit",
      ],
      news_channel_scope: ["global", "university", "campus", "course"],
      report_status: ["pending", "reviewed", "resolved", "dismissed"],
      ru_meal: ["lunch", "dinner"],
      ru_queue_level: ["none", "small", "medium", "large"],
    },
  },
} as const
