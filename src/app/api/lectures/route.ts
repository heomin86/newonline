import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { Database, LectureInsert, LectureFilters } from '@/types/database'
import { z } from 'zod'

// Validation schemas
const createLectureSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  description: z.string().optional(),
  content: z.string().optional(),
  duration: z.string().optional(),
  scheduled_at: z.string().optional(),
  video_url: z.string().url().optional().or(z.literal('')),
  thumbnail_url: z.string().url().optional().or(z.literal('')),
  tags: z.array(z.string()).optional(),
  prerequisites: z.array(z.string()).optional(),
  difficulty_level: z.number().min(1).max(5).optional(),
  max_participants: z.number().min(1).optional(),
  price: z.number().min(0).optional(),
})

const filtersSchema = z.object({
  status: z.enum(['draft', 'published', 'archived']).optional(),
  instructor_id: z.string().uuid().optional(),
  tags: z.array(z.string()).optional(),
  difficulty_level: z.number().min(1).max(5).optional(),
  price_min: z.number().min(0).optional(),
  price_max: z.number().min(0).optional(),
  search: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
  sort_by: z.enum(['created_at', 'title', 'scheduled_at', 'price']).default('created_at'),
  sort_order: z.enum(['asc', 'desc']).default('desc'),
})

// GET /api/lectures - Fetch lectures with filters and pagination
export async function GET(request: NextRequest) {
  try {
    const cookieStore = cookies()
    const supabase = createRouteHandlerClient<Database>({ cookies: () => cookieStore })

    // Get current user (optional for public access)
    const { data: { user } } = await supabase.auth.getUser()

    // Parse query parameters
    const url = new URL(request.url)
    const rawSearchParams = Object.fromEntries(url.searchParams.entries())
    
    // Convert and type query parameters correctly
    const searchParams: any = { ...rawSearchParams }
    
    // Convert arrays from query string
    if (searchParams.tags && typeof searchParams.tags === 'string') {
      searchParams.tags = searchParams.tags.split(',')
    }

    // Convert numbers
    if (searchParams.page) searchParams.page = parseInt(searchParams.page)
    if (searchParams.limit) searchParams.limit = parseInt(searchParams.limit)
    if (searchParams.difficulty_level) searchParams.difficulty_level = parseInt(searchParams.difficulty_level)
    if (searchParams.price_min) searchParams.price_min = parseFloat(searchParams.price_min)
    if (searchParams.price_max) searchParams.price_max = parseFloat(searchParams.price_max)

    const filters = filtersSchema.parse(searchParams)

    // Build query
    let query = supabase
      .from('lectures')
      .select(`
        *,
        instructor:profiles!lectures_instructor_id_fkey(*),
        enrollments(count),
        user_enrollment:enrollments!inner(
          id,
          student_id,
          enrolled_at,
          completed_at,
          progress
        )
      `, { count: 'exact' })

    // Apply filters
    if (filters.status) {
      query = query.eq('status', filters.status)
    } else {
      // Default to published for non-authenticated users and non-instructors
      let showAllStatuses = false
      
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()

        showAllStatuses = profile?.role === 'instructor' || profile?.role === 'admin'
      }
      
      if (!showAllStatuses) {
        query = query.eq('status', 'published')
      }
    }

    if (filters.instructor_id) {
      query = query.eq('instructor_id', filters.instructor_id)
    }

    if (filters.tags && filters.tags.length > 0) {
      query = query.overlaps('tags', filters.tags)
    }

    if (filters.difficulty_level) {
      query = query.eq('difficulty_level', filters.difficulty_level)
    }

    if (filters.price_min !== undefined) {
      query = query.gte('price', filters.price_min)
    }

    if (filters.price_max !== undefined) {
      query = query.lte('price', filters.price_max)
    }

    if (filters.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
    }

    // Apply sorting
    query = query.order(filters.sort_by, { ascending: filters.sort_order === 'asc' })

    // Apply pagination
    const from = (filters.page - 1) * filters.limit
    const to = from + filters.limit - 1
    query = query.range(from, to)

    const { data: lectures, error, count } = await query

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to fetch lectures' }, { status: 500 })
    }

    // Transform data
    const transformedLectures = lectures?.map(lecture => ({
      ...lecture,
      instructor: lecture.instructor,
      enrollment_count: lecture.enrollments?.[0]?.count || 0,
      user_enrollment: user ? (lecture.user_enrollment?.find((e: any) => e.student_id === user.id) || null) : null
    })) || []

    return NextResponse.json({
      data: transformedLectures,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / filters.limit)
      }
    })

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/lectures - Create a new lecture
export async function POST(request: NextRequest) {
  try {
    const cookieStore = cookies()
    const supabase = createRouteHandlerClient<Database>({ cookies: () => cookieStore })

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Check if user is instructor or admin
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    if (profile.role !== 'instructor' && profile.role !== 'admin') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    // Parse and validate request body
    const body = await request.json()
    const validatedData = createLectureSchema.parse(body)

    // Create lecture
    const lectureData: LectureInsert = {
      ...validatedData,
      instructor_id: user.id,
      status: 'draft', // New lectures start as draft
    }

    const { data: lecture, error } = await supabase
      .from('lectures')
      .insert(lectureData)
      .select(`
        *,
        instructor:profiles!lectures_instructor_id_fkey(*)
      `)
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to create lecture' }, { status: 500 })
    }

    return NextResponse.json({ data: lecture }, { status: 201 })

  } catch (error) {
    console.error('API error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}