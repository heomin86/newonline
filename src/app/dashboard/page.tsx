import React from 'react'
import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getUser } from '@/lib/supabase/server'
import { 
  GraduationCap, 
  BookOpen, 
  Users, 
  TrendingUp,
  Clock,
  Award,
  ChevronRight,
  Play
} from 'lucide-react'
import Link from 'next/link'
import LogoutButton from '@/components/auth/LogoutButton'

export const metadata: Metadata = {
  title: 'Dashboard | Lecture Platform',
  description: 'Your learning dashboard - track your progress and discover new courses.',
}

export default async function DashboardPage() {
  const user = await getUser()
  
  // Redirect if not logged in
  if (!user) {
    redirect('/auth/login?redirect=/dashboard')
  }

  // Mock data for demonstration
  const stats = {
    enrolledCourses: 5,
    completedCourses: 2,
    totalWatchTime: 24,
    certificates: 2
  }

  const recentCourses = [
    {
      id: 1,
      title: 'Introduction to React',
      instructor: 'John Smith',
      progress: 75,
      thumbnail: '/api/placeholder/300/200',
      lastWatched: '2 days ago'
    },
    {
      id: 2,
      title: 'Advanced TypeScript',
      instructor: 'Sarah Johnson',
      progress: 30,
      thumbnail: '/api/placeholder/300/200',
      lastWatched: '1 week ago'
    },
    {
      id: 3,
      title: 'Node.js Fundamentals',
      instructor: 'Mike Davis',
      progress: 100,
      thumbnail: '/api/placeholder/300/200',
      lastWatched: 'Completed'
    }
  ]

  const recommendations = [
    {
      id: 4,
      title: 'Vue.js for Beginners',
      instructor: 'Emma Wilson',
      rating: 4.8,
      duration: '8h 30m',
      thumbnail: '/api/placeholder/300/200'
    },
    {
      id: 5,
      title: 'GraphQL Masterclass',
      instructor: 'David Brown',
      rating: 4.9,
      duration: '12h 15m',
      thumbnail: '/api/placeholder/300/200'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <GraduationCap className="w-8 h-8 text-primary-600" />
              <h1 className="text-2xl font-bold text-gray-900">Learning Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome back, {user.email?.split('@')[0]}!</span>
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-primary-600">
                  {user.email?.[0]?.toUpperCase()}
                </span>
              </div>
              <LogoutButton variant="text" />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <BookOpen className="w-8 h-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Enrolled Courses</p>
                <p className="text-2xl font-bold text-gray-900">{stats.enrolledCourses}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <Award className="w-8 h-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.completedCourses}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <Clock className="w-8 h-8 text-purple-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Watch Time</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalWatchTime}h</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 text-orange-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Certificates</p>
                <p className="text-2xl font-bold text-gray-900">{stats.certificates}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Continue Learning */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Continue Learning</h2>
                <p className="text-sm text-gray-600">Pick up where you left off</p>
              </div>
              <div className="p-6">
                <div className="space-y-6">
                  {recentCourses.map((course) => (
                    <div key={course.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors">
                      <div className="w-20 h-14 bg-gray-200 rounded-lg flex items-center justify-center">
                        <Play className="w-6 h-6 text-gray-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {course.title}
                        </h3>
                        <p className="text-sm text-gray-500">{course.instructor}</p>
                        <div className="mt-2 flex items-center space-x-4">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${course.progress}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-500">{course.progress}%</span>
                        </div>
                      </div>
                      <div className="text-sm text-gray-500">
                        {course.lastWatched}
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  ))}
                </div>
                <div className="mt-6">
                  <Link 
                    href="/lectures"
                    className="text-primary-600 hover:text-primary-500 text-sm font-medium inline-flex items-center"
                  >
                    View all courses
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Recommended for You</h2>
                <p className="text-sm text-gray-600">Based on your learning history</p>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {recommendations.map((course) => (
                    <div key={course.id} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                      <div className="w-full h-32 bg-gray-200 rounded-lg mb-3 flex items-center justify-center">
                        <Play className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-sm font-medium text-gray-900 mb-1">
                        {course.title}
                      </h3>
                      <p className="text-xs text-gray-500 mb-2">{course.instructor}</p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>⭐ {course.rating}</span>
                        <span>{course.duration}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6">
                  <Link 
                    href="/lectures"
                    className="w-full bg-primary-600 text-white text-sm font-medium py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors inline-flex items-center justify-center"
                  >
                    Explore More Courses
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}