'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { 
  Clock, 
  Users, 
  Star, 
  Calendar, 
  DollarSign, 
  User,
  BookOpen,
  Video
} from 'lucide-react'
import { LectureWithInstructor } from '@/types/database'
import { formatDistanceToNow, parseISO } from 'date-fns'
import PaymentButton from '@/components/payments/PaymentButton'

interface LectureCardProps {
  lecture: LectureWithInstructor
  showEnrollButton?: boolean
  isEnrolled?: boolean
  onEnroll?: (lectureId: string) => void
  studentId?: string
  showPaymentButton?: boolean
}

export const LectureCard: React.FC<LectureCardProps> = ({
  lecture,
  showEnrollButton = true,
  isEnrolled = false,
  onEnroll,
  studentId,
  showPaymentButton = true
}) => {
  const formattedDate = lecture.scheduled_at 
    ? formatDistanceToNow(parseISO(lecture.scheduled_at), { addSuffix: true })
    : null

  const getDifficultyColor = (level: number) => {
    switch (level) {
      case 1:
      case 2:
        return 'bg-green-100 text-green-800'
      case 3:
        return 'bg-yellow-100 text-yellow-800'
      case 4:
      case 5:
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getDifficultyLabel = (level: number) => {
    switch (level) {
      case 1:
        return 'Beginner'
      case 2:
        return 'Easy'
      case 3:
        return 'Intermediate'
      case 4:
        return 'Advanced'
      case 5:
        return 'Expert'
      default:
        return 'Unknown'
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300 group">
      {/* Thumbnail */}
      <div className="relative h-48 bg-gradient-to-br from-primary-500 to-primary-600">
        {lecture.thumbnail_url ? (
          <Image
            src={lecture.thumbnail_url}
            alt={lecture.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <BookOpen className="w-16 h-16 text-white/70" />
          </div>
        )}
        
        {/* Status badge */}
        <div className="absolute top-3 left-3">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
            lecture.status === 'published' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            {lecture.status === 'published' ? 'Live' : 'Draft'}
          </span>
        </div>

        {/* Price badge */}
        {lecture.price !== null && lecture.price > 0 && (
          <div className="absolute top-3 right-3">
            <span className="bg-white text-gray-900 px-2 py-1 text-sm font-semibold rounded-lg shadow-sm">
              ${lecture.price}
            </span>
          </div>
        )}

        {/* Video indicator */}
        {lecture.video_url && (
          <div className="absolute bottom-3 right-3">
            <div className="bg-black/70 text-white p-2 rounded-lg">
              <Video className="w-4 h-4" />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Title and Description */}
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
            <Link href={`/lectures/${lecture.id}`}>
              {lecture.title}
            </Link>
          </h3>
          {lecture.description && (
            <p className="text-gray-600 text-sm line-clamp-2">
              {lecture.description}
            </p>
          )}
        </div>

        {/* Instructor */}
        <div className="flex items-center space-x-2 mb-4">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
            {lecture.instructor.avatar_url ? (
              <Image
                src={lecture.instructor.avatar_url}
                alt={lecture.instructor.full_name}
                width={32}
                height={32}
                className="rounded-full"
              />
            ) : (
              <User className="w-4 h-4 text-gray-500" />
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              {lecture.instructor.full_name}
            </p>
            <p className="text-xs text-gray-500 capitalize">
              {lecture.instructor.role}
            </p>
          </div>
        </div>

        {/* Tags */}
        {lecture.tags && lecture.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {lecture.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-md"
              >
                {tag}
              </span>
            ))}
            {lecture.tags.length > 3 && (
              <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-md">
                +{lecture.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Metadata */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center space-x-4">
            {lecture.duration && (
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>{lecture.duration}</span>
              </div>
            )}
            
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4" />
              <span>{lecture.enrollment_count || 0}</span>
            </div>

            {formattedDate && (
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>{formattedDate}</span>
              </div>
            )}
          </div>

          {lecture.difficulty_level && (
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getDifficultyColor(lecture.difficulty_level)}`}>
              {getDifficultyLabel(lecture.difficulty_level)}
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <Link
            href={`/lectures/${lecture.id}`}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            View Details →
          </Link>

          {/* 결제 버튼 또는 기존 등록 버튼 */}
          <div className="flex space-x-2">
            {showPaymentButton && studentId && lecture.price && lecture.price > 0 ? (
              <PaymentButton
                lecture={lecture}
                studentId={studentId}
                isEnrolled={isEnrolled}
              />
            ) : showEnrollButton ? (
              <button
                onClick={() => onEnroll?.(lecture.id)}
                disabled={isEnrolled}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isEnrolled
                    ? 'bg-green-100 text-green-800 cursor-default'
                    : 'bg-primary-600 text-white hover:bg-primary-700'
                }`}
              >
                {isEnrolled ? 'Enrolled' : lecture.price && lecture.price > 0 ? `₩${lecture.price.toLocaleString()}` : 'Enroll Now'}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LectureCard