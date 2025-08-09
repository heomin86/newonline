'use client'

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { LectureWithInstructor, LectureFilters, UserRole } from '@/types/database'
import LectureCard from './LectureCard'
import LectureFiltersComponent from './LectureFilters'
import LectureSearch from './LectureSearch'
import LoadingSkeleton from './LoadingSkeleton'
import { 
  ChevronLeft, 
  ChevronRight, 
  AlertCircle,
  BookOpen 
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { User } from '@supabase/supabase-js'

// Create Supabase client outside component to prevent recreating on every render
const supabase = createClient()

interface LectureListProps {
  initialLectures?: LectureWithInstructor[]
  initialTotalCount?: number
  showFilters?: boolean
  showSearch?: boolean
  showEnrollButton?: boolean
  showPaymentButton?: boolean
  itemsPerPage?: number
  instructorId?: string // Filter by specific instructor
  userRole?: UserRole
  user?: User | null
}

export const LectureList: React.FC<LectureListProps> = ({
  initialLectures = [],
  initialTotalCount = 0,
  showFilters = true,
  showSearch = true,
  showEnrollButton = true,
  showPaymentButton = true,
  itemsPerPage = 12,
  instructorId,
  userRole,
  user
}) => {
  const [lectures, setLectures] = useState<LectureWithInstructor[]>(initialLectures)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalCount, setTotalCount] = useState(initialTotalCount)
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState<LectureFilters>({})
  const [userEnrollments, setUserEnrollments] = useState<Set<string>>(new Set())
  const hasFetchedRef = useRef(false)
  
  const router = useRouter()

  // Fetch lectures with filters and pagination
  const fetchLectures = useCallback(async (page = 1, search = '', currentFilters: LectureFilters = {}) => {
    console.log('fetchLectures called:', { page, search, currentFilters })
    setLoading(true)
    setError(null)
    
    try {
      let query = supabase
        .from('lectures')
        .select(`
          *,
          instructor:profiles!lectures_instructor_id_fkey(*),
          enrollments(count)
        `, { count: 'exact' })
        .eq('status', 'published') // Only show published lectures to students
        .order('created_at', { ascending: false })

      // Apply instructor filter if provided
      if (instructorId) {
        query = query.eq('instructor_id', instructorId)
      }

      // Apply search
      if (search.trim()) {
        query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
      }

      // Apply filters
      if (currentFilters.tags && currentFilters.tags.length > 0) {
        query = query.overlaps('tags', currentFilters.tags)
      }

      if (currentFilters.difficulty_level) {
        query = query.eq('difficulty_level', currentFilters.difficulty_level)
      }

      if (currentFilters.price_min !== undefined) {
        query = query.gte('price', currentFilters.price_min)
      }

      if (currentFilters.price_max !== undefined) {
        query = query.lte('price', currentFilters.price_max)
      }

      // Pagination
      const from = (page - 1) * itemsPerPage
      const to = from + itemsPerPage - 1
      query = query.range(from, to)

      const { data, error, count } = await query
      console.log('Supabase response:', { data, error, count })

      if (error) throw error

      // Transform data to match expected type
      const lecturesWithInstructor: LectureWithInstructor[] = data?.map(lecture => ({
        ...lecture,
        instructor: lecture.instructor,
        enrollment_count: lecture.enrollments?.[0]?.count || 0
      })) || []

      setLectures(lecturesWithInstructor)
      setTotalCount(count || 0)
    } catch (err) {
      console.error('Error fetching lectures:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch lectures')
    } finally {
      setLoading(false)
    }
  }, [instructorId, itemsPerPage])

  // Fetch user enrollments
  const fetchUserEnrollments = useCallback(async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('enrollments')
        .select('lecture_id')
        .eq('student_id', user.id)

      if (error) throw error

      const enrollmentIds = new Set(data?.map(e => e.lecture_id) || [])
      setUserEnrollments(enrollmentIds)
    } catch (err) {
      console.error('Error fetching user enrollments:', err)
    }
  }, [user])

  // Handle enrollment
  const handleEnroll = async (lectureId: string) => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    try {
      const { error } = await supabase
        .from('enrollments')
        .insert({
          student_id: user.id,
          lecture_id: lectureId
        })

      if (error) throw error

      // Update local state
      setUserEnrollments(prev => {
        const newSet = new Set(prev)
        newSet.add(lectureId)
        return newSet
      })
      
      // Refresh lectures to update enrollment count
      fetchLectures(currentPage, searchQuery, filters)
    } catch (err) {
      console.error('Error enrolling in lecture:', err)
      setError(err instanceof Error ? err.message : 'Failed to enroll in lecture')
    }
  }

  // Handle search
  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setCurrentPage(1)
    fetchLectures(1, query, filters)
  }

  // Handle filter changes
  const handleFilterChange = (newFilters: LectureFilters) => {
    setFilters(newFilters)
    setCurrentPage(1)
    fetchLectures(1, searchQuery, newFilters)
  }

  // Handle pagination
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    fetchLectures(page, searchQuery, filters)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Calculate pagination
  const totalPages = Math.ceil(totalCount / itemsPerPage)
  const hasNextPage = currentPage < totalPages
  const hasPrevPage = currentPage > 1

  // Initial load - fetch lectures once on mount only if no initial data provided
  useEffect(() => {
    if (!hasFetchedRef.current && initialLectures.length === 0) {
      hasFetchedRef.current = true
      
      // Define fetch function inside useEffect to avoid dependency issues
      const initialFetch = async () => {
        console.log('Initial fetch called')
        setLoading(true)
        setError(null)
        
        try {
          let query = supabase
            .from('lectures')
            .select(`
              *,
              instructor:profiles!lectures_instructor_id_fkey(*),
              enrollments(count)
            `, { count: 'exact' })
            .eq('status', 'published')
            .order('created_at', { ascending: false })

          // Apply instructor filter if provided
          if (instructorId) {
            query = query.eq('instructor_id', instructorId)
          }

          // Pagination
          const from = 0
          const to = itemsPerPage - 1
          query = query.range(from, to)

          const { data, error, count } = await query
          console.log('Initial Supabase response:', { data, error, count })

          if (error) throw error

          // Transform data to match expected type
          const lecturesWithInstructor: LectureWithInstructor[] = data?.map(lecture => ({
            ...lecture,
            instructor: lecture.instructor,
            enrollment_count: lecture.enrollments?.[0]?.count || 0
          })) || []

          setLectures(lecturesWithInstructor)
          setTotalCount(count || 0)
        } catch (err) {
          console.error('Error in initial fetch:', err)
          setError(err instanceof Error ? err.message : 'Failed to fetch lectures')
        } finally {
          setLoading(false)
        }
      }
      
      initialFetch()
    } else if (initialLectures.length > 0) {
      // If initial lectures provided, just set total count properly
      console.log('Using initial lectures from server')
      hasFetchedRef.current = true
      // Don't override totalCount as it's already set from initialTotalCount
    }
  }, [instructorId, itemsPerPage, initialLectures.length]) // Include initialLectures.length as dependency

  // User enrollments load
  useEffect(() => {
    if (user) {
      fetchUserEnrollments()
    }
  }, [user, fetchUserEnrollments])

  // Memoized pagination buttons
  const paginationButtons = useMemo(() => {
    const buttons = []
    const maxButtons = 5
    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2))
    let endPage = Math.min(totalPages, startPage + maxButtons - 1)

    if (endPage - startPage + 1 < maxButtons) {
      startPage = Math.max(1, endPage - maxButtons + 1)
    }

    for (let i = startPage; i <= endPage; i++) {
      buttons.push(i)
    }

    return buttons
  }, [currentPage, totalPages])

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Lectures</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={() => fetchLectures(currentPage, searchQuery, filters)}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="space-y-4">
        {showSearch && (
          <LectureSearch
            onSearch={handleSearch}
            placeholder="Search lectures..."
            initialValue={searchQuery}
          />
        )}

        {showFilters && (
          <LectureFiltersComponent
            filters={filters}
            onFilterChange={handleFilterChange}
            className="w-full"
          />
        )}
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {loading ? (
            <span>Loading...</span>
          ) : (
            <span>
              Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalCount)} - {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount} lectures
            </span>
          )}
        </div>

        {!loading && totalCount > itemsPerPage && (
          <div className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <LoadingSkeleton itemsPerPage={itemsPerPage} />
      )}

      {/* Lectures Grid */}
      {!loading && (
        <>
          {lectures.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Lectures Found</h3>
              <p className="text-gray-600">
                {searchQuery || Object.keys(filters).length > 0
                  ? 'Try adjusting your search or filters'
                  : 'No lectures are available at the moment'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {lectures.map((lecture) => (
                <LectureCard
                  key={lecture.id}
                  lecture={lecture}
                  showEnrollButton={showEnrollButton && userRole !== 'instructor'}
                  showPaymentButton={showPaymentButton && userRole !== 'instructor'}
                  isEnrolled={userEnrollments.has(lecture.id)}
                  onEnroll={handleEnroll}
                  studentId={user?.id}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2 pt-8">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={!hasPrevPage}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </button>

          <div className="flex items-center space-x-1">
            {paginationButtons.map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-3 py-2 text-sm font-medium rounded-lg ${
                  page === currentPage
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50 hover:text-gray-700'
                }`}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={!hasNextPage}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      )}
    </div>
  )
}

export default LectureList