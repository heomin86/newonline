import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { Database, EnrollmentUpdate } from '@/types/database'
import { z } from 'zod'

// Validation schema for updates
const updateEnrollmentSchema = z.object({
  progress: z.number().min(0).max(100).optional(),
  rating: z.number().min(1).max(5).optional(),
  review: z.string().max(1000).optional(),
  completed_at: z.string().optional().nullable(),
})

interface RouteParams {
  params: {
    id: string
  }
}

// Helper function to check if user can modify enrollment
async function canModifyEnrollment(supabase: any, userId: string, enrollmentId: string) {
  const { data: enrollment } = await supabase
    .from('enrollments')
    .select('student_id')
    .eq('id', enrollmentId)
    .single()

  return enrollment?.student_id === userId
}

// GET /api/enrollments/[id] - Get a specific enrollment
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const cookieStore = cookies()
    const supabase = createRouteHandlerClient<Database>({ cookies: () => cookieStore })

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Fetch enrollment with related data
    const { data: enrollment, error } = await supabase
      .from('enrollments')
      .select(`
        *,
        lecture:lectures(
          *,
          instructor:profiles!lectures_instructor_id_fkey(*),
          materials:lecture_materials(*),
          sessions:lecture_sessions(*)
        )
      `)
      .eq('id', params.id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 })
      }
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to fetch enrollment' }, { status: 500 })
    }

    // Check if user can access this enrollment
    if (enrollment.student_id !== user.id) {
      // Check if user is the instructor or admin
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      const isInstructor = enrollment.lecture?.instructor_id === user.id
      const isAdmin = profile?.role === 'admin'

      if (!isInstructor && !isAdmin) {
        return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 })
      }
    }

    return NextResponse.json({ data: enrollment })

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/enrollments/[id] - Update an enrollment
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
    const canModify = await canModifyEnrollment(supabase, user.id, params.id)
    if (!canModify) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    // Parse and validate request body
    const body = await request.json()
    const validatedData = updateEnrollmentSchema.parse(body)

    // Auto-set completed_at if progress reaches 100%
    if (validatedData.progress === 100 && validatedData.completed_at === undefined) {
      validatedData.completed_at = new Date().toISOString()
    }

    // Update enrollment
    const { data: enrollment, error } = await supabase
      .from('enrollments')
      .update(validatedData as EnrollmentUpdate)
      .eq('id', params.id)
      .select(`
        *,
        lecture:lectures(
          *,
          instructor:profiles!lectures_instructor_id_fkey(*)
        )
      `)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 })
      }
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to update enrollment' }, { status: 500 })
    }

    return NextResponse.json({ data: enrollment })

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

// DELETE /api/enrollments/[id] - Unenroll from a lecture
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
    const canModify = await canModifyEnrollment(supabase, user.id, params.id)
    if (!canModify) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    // Get enrollment details to check if it's completed
    const { data: enrollment, error: enrollmentError } = await supabase
      .from('enrollments')
      .select('completed_at, progress')
      .eq('id', params.id)
      .single()

    if (enrollmentError) {
      if (enrollmentError.code === 'PGRST116') {
        return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 })
      }
      console.error('Database error:', enrollmentError)
      return NextResponse.json({ error: 'Failed to fetch enrollment' }, { status: 500 })
    }

    // Prevent unenrollment if lecture is completed
    if (enrollment.completed_at) {
      return NextResponse.json(
        { error: 'Cannot unenroll from completed lectures' },
        { status: 400 }
      )
    }

    // Prevent unenrollment if significant progress has been made
    if (enrollment.progress > 50) {
      return NextResponse.json(
        { error: 'Cannot unenroll after 50% progress. Contact support if needed.' },
        { status: 400 }
      )
    }

    // Delete enrollment
    const { error } = await supabase
      .from('enrollments')
      .delete()
      .eq('id', params.id)

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 })
      }
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to delete enrollment' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Successfully unenrolled from lecture' })

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}