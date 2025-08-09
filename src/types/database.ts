export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'student' | 'instructor' | 'admin'
export type LectureStatus = 'draft' | 'published' | 'archived'
export type PaymentStatus = 'PENDING' | 'IN_PROGRESS' | 'WAITING_FOR_DEPOSIT' | 'DONE' | 'CANCELED' | 'PARTIAL_CANCELED' | 'ABORTED' | 'EXPIRED'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          avatar_url: string | null
          role: UserRole
          bio: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name: string
          avatar_url?: string | null
          role?: UserRole
          bio?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          avatar_url?: string | null
          role?: UserRole
          bio?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      lectures: {
        Row: {
          id: string
          title: string
          description: string | null
          content: string | null
          instructor_id: string
          duration: string | null
          scheduled_at: string | null
          video_url: string | null
          thumbnail_url: string | null
          status: LectureStatus
          tags: string[] | null
          prerequisites: string[] | null
          difficulty_level: number | null
          max_participants: number | null
          price: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          content?: string | null
          instructor_id: string
          duration?: string | null
          scheduled_at?: string | null
          video_url?: string | null
          thumbnail_url?: string | null
          status?: LectureStatus
          tags?: string[] | null
          prerequisites?: string[] | null
          difficulty_level?: number | null
          max_participants?: number | null
          price?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          content?: string | null
          instructor_id?: string
          duration?: string | null
          scheduled_at?: string | null
          video_url?: string | null
          thumbnail_url?: string | null
          status?: LectureStatus
          tags?: string[] | null
          prerequisites?: string[] | null
          difficulty_level?: number | null
          max_participants?: number | null
          price?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      enrollments: {
        Row: {
          id: string
          student_id: string
          lecture_id: string
          enrolled_at: string
          completed_at: string | null
          progress: number | null
          rating: number | null
          review: string | null
        }
        Insert: {
          id?: string
          student_id: string
          lecture_id: string
          enrolled_at?: string
          completed_at?: string | null
          progress?: number | null
          rating?: number | null
          review?: string | null
        }
        Update: {
          id?: string
          student_id?: string
          lecture_id?: string
          enrolled_at?: string
          completed_at?: string | null
          progress?: number | null
          rating?: number | null
          review?: string | null
        }
      }
      lecture_materials: {
        Row: {
          id: string
          lecture_id: string
          title: string
          description: string | null
          file_url: string
          file_type: string
          file_size: number | null
          is_downloadable: boolean | null
          sort_order: number | null
          created_at: string
        }
        Insert: {
          id?: string
          lecture_id: string
          title: string
          description?: string | null
          file_url: string
          file_type: string
          file_size?: number | null
          is_downloadable?: boolean | null
          sort_order?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          lecture_id?: string
          title?: string
          description?: string | null
          file_url?: string
          file_type?: string
          file_size?: number | null
          is_downloadable?: boolean | null
          sort_order?: number | null
          created_at?: string
        }
      }
      lecture_sessions: {
        Row: {
          id: string
          lecture_id: string
          title: string
          start_time: string
          end_time: string
          meeting_url: string | null
          max_participants: number | null
          is_recording_enabled: boolean | null
          recording_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          lecture_id: string
          title: string
          start_time: string
          end_time: string
          meeting_url?: string | null
          max_participants?: number | null
          is_recording_enabled?: boolean | null
          recording_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          lecture_id?: string
          title?: string
          start_time?: string
          end_time?: string
          meeting_url?: string | null
          max_participants?: number | null
          is_recording_enabled?: boolean | null
          recording_url?: string | null
          created_at?: string
        }
      }
      session_attendees: {
        Row: {
          id: string
          session_id: string
          student_id: string
          joined_at: string | null
          left_at: string | null
          attendance_duration: string | null
        }
        Insert: {
          id?: string
          session_id: string
          student_id: string
          joined_at?: string | null
          left_at?: string | null
          attendance_duration?: string | null
        }
        Update: {
          id?: string
          session_id?: string
          student_id?: string
          joined_at?: string | null
          left_at?: string | null
          attendance_duration?: string | null
        }
      }
      payments: {
        Row: {
          id: string
          order_id: string
          payment_key: string | null
          student_id: string
          lecture_id: string
          amount: number
          status: PaymentStatus
          payment_method: string | null
          card_company: string | null
          card_number: string | null
          receipt_url: string | null
          checkout_url: string | null
          failure_code: string | null
          failure_message: string | null
          toss_transaction_key: string | null
          approved_at: string | null
          requested_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          payment_key?: string | null
          student_id: string
          lecture_id: string
          amount: number
          status?: PaymentStatus
          payment_method?: string | null
          card_company?: string | null
          card_number?: string | null
          receipt_url?: string | null
          checkout_url?: string | null
          failure_code?: string | null
          failure_message?: string | null
          toss_transaction_key?: string | null
          approved_at?: string | null
          requested_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          payment_key?: string | null
          student_id?: string
          lecture_id?: string
          amount?: number
          status?: PaymentStatus
          payment_method?: string | null
          card_company?: string | null
          card_number?: string | null
          receipt_url?: string | null
          checkout_url?: string | null
          failure_code?: string | null
          failure_message?: string | null
          toss_transaction_key?: string | null
          approved_at?: string | null
          requested_at?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: UserRole
      lecture_status: LectureStatus
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Helper types for working with the database
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Lecture = Database['public']['Tables']['lectures']['Row'] & {
  instructor?: Profile
  enrollment_count?: number
  user_enrollment?: Enrollment | null
}
export type Enrollment = Database['public']['Tables']['enrollments']['Row']
export type LectureMaterial = Database['public']['Tables']['lecture_materials']['Row']
export type LectureSession = Database['public']['Tables']['lecture_sessions']['Row']
export type SessionAttendee = Database['public']['Tables']['session_attendees']['Row']
export type Payment = Database['public']['Tables']['payments']['Row']

// Insert types
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert']
export type LectureInsert = Database['public']['Tables']['lectures']['Insert']
export type EnrollmentInsert = Database['public']['Tables']['enrollments']['Insert']
export type LectureMaterialInsert = Database['public']['Tables']['lecture_materials']['Insert']
export type LectureSessionInsert = Database['public']['Tables']['lecture_sessions']['Insert']
export type SessionAttendeeInsert = Database['public']['Tables']['session_attendees']['Insert']
export type PaymentInsert = Database['public']['Tables']['payments']['Insert']

// Update types
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update']
export type LectureUpdate = Database['public']['Tables']['lectures']['Update']
export type EnrollmentUpdate = Database['public']['Tables']['enrollments']['Update']
export type LectureMaterialUpdate = Database['public']['Tables']['lecture_materials']['Update']
export type LectureSessionUpdate = Database['public']['Tables']['lecture_sessions']['Update']
export type SessionAttendeeUpdate = Database['public']['Tables']['session_attendees']['Update']
export type PaymentUpdate = Database['public']['Tables']['payments']['Update']

// Extended types for UI components
export interface LectureWithInstructor extends Lecture {
  instructor: Profile
  enrollment_count: number
  user_enrollment?: Enrollment | null
  materials?: LectureMaterial[]
  sessions?: LectureSession[]
}

export interface EnrollmentWithLecture extends Enrollment {
  lecture: LectureWithInstructor
}

export interface SessionWithLecture extends LectureSession {
  lecture: Lecture
  attendance?: SessionAttendee[]
}

export interface PaymentWithLecture extends Payment {
  lecture: LectureWithInstructor
}

export interface LectureWithPayment extends LectureWithInstructor {
  payment?: Payment
}

// Form types
export interface LectureFormData {
  title: string
  description: string
  content?: string
  duration?: string
  scheduled_at?: string
  video_url?: string
  thumbnail_url?: string
  tags?: string[]
  prerequisites?: string[]
  difficulty_level?: number
  max_participants?: number
  price?: number
}

export interface ProfileFormData {
  full_name: string
  bio?: string
  avatar_url?: string
  role: UserRole
}

// API Response types
export interface APIResponse<T = any> {
  data?: T
  error?: string
  message?: string
  success: boolean
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  count: number
  page: number
  limit: number
  totalPages: number
}

// Search and filter types
export interface LectureFilters {
  status?: LectureStatus
  instructor_id?: string
  tags?: string[]
  difficulty_level?: number
  price_min?: number
  price_max?: number
  search?: string
}

export interface PaginationParams {
  page?: number
  limit?: number
  sort_by?: string
  sort_order?: 'asc' | 'desc'
}