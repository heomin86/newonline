import React from 'react'
import { Metadata } from 'next'
import { createServerClient, getUser, getUserProfile } from '@/lib/supabase/server'
import LectureList from '@/components/lectures/LectureList'
import { LectureWithInstructor } from '@/types/database'
import { BookOpen, GraduationCap } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Browse Lectures | Lecture Platform',
  description: 'Discover and enroll in expert-led lectures across various topics and skill levels.',
}

// Get initial lectures for SSR
async function getInitialLectures(): Promise<{lectures: LectureWithInstructor[], totalCount: number}> {
  const supabase = createServerClient()
  
  try {
    const { data, error, count } = await supabase
      .from('lectures')
      .select(`
        *,
        instructor:profiles!lectures_instructor_id_fkey(*),
        enrollments(count)
      `, { count: 'exact' })
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(12) // Initial load

    if (error) {
      console.error('Error fetching initial lectures:', error)
      return { lectures: [], totalCount: 0 }
    }

    // Transform data to match expected type
    const lectures = data?.map(lecture => ({
      ...lecture,
      instructor: lecture.instructor,
      enrollment_count: lecture.enrollments?.[0]?.count || 0
    })) || []
    
    return { lectures, totalCount: count || 0 }
  } catch (error) {
    console.error('Error fetching initial lectures:', error)
    return { lectures: [], totalCount: 0 }
  }
}

export default async function LecturesPage() {
  const [initialData, user, userProfile] = await Promise.all([
    getInitialLectures(),
    getUser(),
    getUser().then(u => u ? getUserProfile(u.id) : null)
  ])
  
  const { lectures: initialLectures, totalCount: initialTotalCount } = initialData

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <GraduationCap className="w-8 h-8 text-primary-600" />
              <h1 className="text-3xl font-bold text-gray-900">Browse Lectures</h1>
            </div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Discover expert-led lectures across various topics and skill levels. 
              Learn from industry professionals and expand your knowledge.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Message for New Users */}
        {!user && (
          <div className="bg-primary-50 border border-primary-200 rounded-lg p-6 mb-8">
            <div className="flex items-start space-x-3">
              <BookOpen className="w-6 h-6 text-primary-600 mt-1" />
              <div>
                <h3 className="text-lg font-semibold text-primary-900 mb-2">
                  Welcome to Our Learning Platform!
                </h3>
                <p className="text-primary-700 mb-4">
                  Browse our collection of expert-led lectures. Create an account to enroll in courses, 
                  track your progress, and access exclusive content.
                </p>
                <div className="flex space-x-3">
                  <a
                    href="/auth/register"
                    className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors font-medium"
                  >
                    Get Started
                  </a>
                  <a
                    href="/auth/login"
                    className="bg-white text-primary-600 px-4 py-2 rounded-lg border border-primary-300 hover:bg-primary-50 transition-colors font-medium"
                  >
                    Sign In
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 p-3 rounded-lg">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{initialTotalCount}+</p>
                <p className="text-gray-600">Available Lectures</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 p-3 rounded-lg">
                <GraduationCap className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">50+</p>
                <p className="text-gray-600">Expert Instructors</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="bg-purple-100 p-3 rounded-lg">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">1000+</p>
                <p className="text-gray-600">Students Enrolled</p>
              </div>
            </div>
          </div>
        </div>

        {/* Lecture List */}
        <LectureList
          initialLectures={initialLectures}
          initialTotalCount={initialTotalCount}
          showFilters={true}
          showSearch={true}
          showEnrollButton={true}
          showPaymentButton={true}
          itemsPerPage={12}
          userRole={userProfile?.role}
          user={user}
        />
      </div>
    </div>
  )
}