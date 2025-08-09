import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { Database, EnrollmentInsert } from '@/types/database'
import { z } from 'zod'

// Validation schemas
const createEnrollmentSchema = z.object({
  lecture_id: z.string().uuid('Invalid lecture ID'),
})

const updateEnrollmentSchema = z.object({
  progress: z.number().min(0).max(100).optional(),
  rating: z.number().min(1).max(5).optional(),
  review: z.string().max(1000).optional(),
})

// GET /api/enrollments - Get user's enrollments
export async function GET(request: NextRequest) {
  try {
    const cookieStore = cookies()
    const supabase = createRouteHandlerClient<Database>({ cookies: () => cookieStore })

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Parse query parameters
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '20'), 100)
    const status = url.searchParams.get('status') // 'completed', 'in-progress', 'not-started'

    // Build query
    let query = supabase
      .from('enrollments')
      .select(`
        *,
        lecture:lectures(
          *,
          instructor:profiles!lectures_instructor_id_fkey(*)
        )
      `, { count: 'exact' })
      .eq('student_id', user.id)
      .order('enrolled_at', { ascending: false })

    // Apply status filter
    if (status === 'completed') {
      query = query.not('completed_at', 'is', null)
    } else if (status === 'in-progress') {
      query = query.is('completed_at', null).gt('progress', 0)
    } else if (status === 'not-started') {
      query = query.is('completed_at', null).eq('progress', 0)
    }

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data: enrollments, error, count } = await query

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to fetch enrollments' }, { status: 500 })
    }

    return NextResponse.json({
      data: enrollments || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    })

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/enrollments - Enroll in a lecture
export async function POST(request: NextRequest) {
  try {
    const cookieStore = cookies()
    const supabase = createRouteHandlerClient<Database>({ cookies: () => cookieStore })

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Get user profile to check role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Only students can enroll in lectures
    if (profile.role !== 'student') {
      return NextResponse.json({ 
        error: 'Only students can enroll in lectures' 
      }, { status: 403 })
    }

    // Parse and validate request body
    const body = await request.json()
    const { lecture_id } = createEnrollmentSchema.parse(body)

    // Check if lecture exists and is published
    const { data: lecture, error: lectureError } = await supabase
      .from('lectures')
      .select('id, status, max_participants, instructor_id')
      .eq('id', lecture_id)
      .single()

    if (lectureError) {
      if (lectureError.code === 'PGRST116') {
        return NextResponse.json({ error: 'Lecture not found' }, { status: 404 })
      }
      console.error('Database error:', lectureError)
      return NextResponse.json({ error: 'Failed to fetch lecture' }, { status: 500 })
    }

    // Check if lecture is published
    if (lecture.status !== 'published') {
      return NextResponse.json({ 
        error: 'Lecture is not available for enrollment' 
      }, { status: 400 })
    }

    // Check if user is not the instructor
    if (lecture.instructor_id === user.id) {
      return NextResponse.json({ 
        error: 'Instructors cannot enroll in their own lectures' 
      }, { status: 400 })
    }

    // Check if already enrolled
    const { data: existingEnrollment, error: enrollmentCheckError } = await supabase
      .from('enrollments')
      .select('id')
      .eq('student_id', user.id)
      .eq('lecture_id', lecture_id)
      .single()

    if (enrollmentCheckError && enrollmentCheckError.code !== 'PGRST116') {
      console.error('Database error:', enrollmentCheckError)
      return NextResponse.json({ error: 'Failed to check enrollment status' }, { status: 500 })
    }

    if (existingEnrollment) {
      return NextResponse.json({ 
        error: 'Already enrolled in this lecture' 
      }, { status: 400 })
    }

    // Check capacity if max_participants is set
    if (lecture.max_participants) {
      const { count, error: countError } = await supabase
        .from('enrollments')
        .select('id', { count: 'exact', head: true })
        .eq('lecture_id', lecture_id)

      if (countError) {
        console.error('Database error:', countError)
        return NextResponse.json({ error: 'Failed to check enrollment capacity' }, { status: 500 })
      }

      if ((count || 0) >= lecture.max_participants) {
        return NextResponse.json({ 
          error: 'Lecture is at full capacity' 
        }, { status: 400 })
      }
    }

    // Create enrollment
    const enrollmentData: EnrollmentInsert = {
      student_id: user.id,
      lecture_id: lecture_id,
      progress: 0,
    }

    const { data: enrollment, error } = await supabase
      .from('enrollments')
      .insert(enrollmentData)
      .select(`
        *,
        lecture:lectures(
          *,
          instructor:profiles!lectures_instructor_id_fkey(*)
        )
      `)
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to create enrollment' }, { status: 500 })
    }

    return NextResponse.json({ data: enrollment }, { status: 201 })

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