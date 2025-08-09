import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { Database, LectureUpdate } from '@/types/database'
import { z } from 'zod'

// Validation schema for updates
const updateLectureSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  content: z.string().optional(),
  duration: z.string().optional(),
  scheduled_at: z.string().optional(),
  video_url: z.string().url().optional().or(z.literal('')),
  thumbnail_url: z.string().url().optional().or(z.literal('')),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  tags: z.array(z.string()).optional(),
  prerequisites: z.array(z.string()).optional(),
  difficulty_level: z.number().min(1).max(5).optional(),
  max_participants: z.number().min(1).optional(),
  price: z.number().min(0).optional(),
})

interface RouteParams {
  params: {
    id: string
  }
}

// Helper function to check if user can modify lecture
async function canModifyLecture(supabase: any, userId: string, lectureId: string) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single()

  if (profile?.role === 'admin') {
    return true
  }

  const { data: lecture } = await supabase
    .from('lectures')
    .select('instructor_id')
    .eq('id', lectureId)
    .single()

  return lecture?.instructor_id === userId
}

// GET /api/lectures/[id] - Get a specific lecture
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const cookieStore = cookies()
    const supabase = createRouteHandlerClient<Database>({ cookies: () => cookieStore })

    const { data: { user } } = await supabase.auth.getUser()

    // Fetch lecture with related data
    const { data: lecture, error } = await supabase
      .from('lectures')
      .select(`
        *,
        instructor:profiles!lectures_instructor_id_fkey(*),
        materials:lecture_materials(*),
        sessions:lecture_sessions(*),
        enrollments(count),
        user_enrollment:enrollments(
          id,
          student_id,
          enrolled_at,
          completed_at,
          progress,
          rating,
          review
        )
      `)
      .eq('id', params.id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Lecture not found' }, { status: 404 })
      }
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to fetch lecture' }, { status: 500 })
    }

    // Check if user has permission to view (for draft lectures)
    if (lecture.status === 'draft') {
      if (!user) {
        return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
      }

      const canView = await canModifyLecture(supabase, user.id, params.id)
      if (!canView) {
        return NextResponse.json({ error: 'Lecture not found' }, { status: 404 })
      }
    }

    // Transform data
    const transformedLecture = {
      ...lecture,
      instructor: lecture.instructor,
      materials: lecture.materials || [],
      sessions: lecture.sessions || [],
      enrollment_count: lecture.enrollments?.[0]?.count || 0,
      user_enrollment: user ? 
        (lecture.user_enrollment?.find((e: any) => e.student_id === user.id) || null) : 
        null
    }

    return NextResponse.json({ data: transformedLecture })

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/lectures/[id] - Update a lecture
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const cookieStore = cookies()
    const supabase = createRouteHandlerClient<Database>({ cookies: () => cookieStore })

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Check permissions
    const canModify = await canModifyLecture(supabase, user.id, params.id)
    if (!canModify) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    // Parse and validate request body
    const body = await request.json()
    const validatedData = updateLectureSchema.parse(body)

    // Update lecture
    const { data: lecture, error } = await supabase
      .from('lectures')
      .update(validatedData as LectureUpdate)
      .eq('id', params.id)
      .select(`
        *,
        instructor:profiles!lectures_instructor_id_fkey(*)
      `)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Lecture not found' }, { status: 404 })
      }
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to update lecture' }, { status: 500 })
    }

    return NextResponse.json({ data: lecture })

  } catch (error) {
    console.error('API error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/lectures/[id] - Delete a lecture
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const cookieStore = cookies()
    const supabase = createRouteHandlerClient<Database>({ cookies: () => cookieStore })

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Check permissions
    const canModify = await canModifyLecture(supabase, user.id, params.id)
    if (!canModify) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    // Check if lecture has enrollments
    const { data: enrollments, error: enrollmentError } = await supabase
      .from('enrollments')
      .select('id')
      .eq('lecture_id', params.id)
      .limit(1)

    if (enrollmentError) {
      console.error('Database error:', enrollmentError)
      return NextResponse.json({ error: 'Failed to check enrollments' }, { status: 500 })
    }

    if (enrollments && enrollments.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete lecture with existing enrollments' },
        { status: 400 }
      )
    }

    // Delete lecture
    const { error } = await supabase
      .from('lectures')
      .delete()
      .eq('id', params.id)

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Lecture not found' }, { status: 404 })
      }
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to delete lecture' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Lecture deleted successfully' })

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}