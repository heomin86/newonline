'use client'

import React from 'react'

interface LoadingSkeletonProps {
  itemsPerPage?: number
  showFilters?: boolean
}

const SkeletonCard: React.FC = () => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-pulse">
    {/* Thumbnail skeleton */}
    <div className="h-48 bg-gray-200">
      <div className="flex justify-between p-3">
        <div className="w-12 h-6 bg-gray-300 rounded-full"></div>
        <div className="w-16 h-6 bg-gray-300 rounded-lg"></div>
      </div>
    </div>

    {/* Content skeleton */}
    <div className="p-6">
      {/* Title */}
      <div className="space-y-2 mb-4">
        <div className="h-5 bg-gray-200 rounded w-4/5"></div>
        <div className="h-4 bg-gray-200 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      </div>

      {/* Instructor */}
      <div className="flex items-center space-x-2 mb-4">
        <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
        <div className="space-y-1">
          <div className="h-4 bg-gray-200 rounded w-24"></div>
          <div className="h-3 bg-gray-200 rounded w-16"></div>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1 mb-4">
        <div className="h-6 bg-gray-200 rounded-md w-16"></div>
        <div className="h-6 bg-gray-200 rounded-md w-20"></div>
        <div className="h-6 bg-gray-200 rounded-md w-12"></div>
      </div>

      {/* Metadata */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="h-4 bg-gray-200 rounded w-16"></div>
          <div className="h-4 bg-gray-200 rounded w-12"></div>
          <div className="h-4 bg-gray-200 rounded w-20"></div>
        </div>
        <div className="h-6 bg-gray-200 rounded-full w-20"></div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-between">
        <div className="h-4 bg-gray-200 rounded w-24"></div>
        <div className="h-8 bg-gray-200 rounded-lg w-24"></div>
      </div>
    </div>
  </div>
)

const SkeletonSearch: React.FC = () => (
  <div className="animate-pulse">
    <div className="h-12 bg-gray-200 rounded-lg w-full"></div>
  </div>
)

const SkeletonFilters: React.FC = () => (
  <div className="bg-white border border-gray-200 rounded-lg animate-pulse">
    <div className="flex items-center justify-between p-4 border-b border-gray-200">
      <div className="flex items-center space-x-2">
        <div className="w-5 h-5 bg-gray-200 rounded"></div>
        <div className="h-5 bg-gray-200 rounded w-16"></div>
      </div>
      <div className="h-4 bg-gray-200 rounded w-20"></div>
    </div>
  </div>
)

const SkeletonPagination: React.FC = () => (
  <div className="flex items-center justify-center space-x-2 pt-8 animate-pulse">
    <div className="h-10 bg-gray-200 rounded-lg w-20"></div>
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="h-10 w-10 bg-gray-200 rounded-lg"></div>
      ))}
    </div>
    <div className="h-10 bg-gray-200 rounded-lg w-20"></div>
  </div>
)

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  itemsPerPage = 12,
  showFilters = true
}) => {
  return (
    <div className="space-y-6">
      {/* Search skeleton */}
      <SkeletonSearch />

      {/* Filters skeleton */}
      {showFilters && <SkeletonFilters />}

      {/* Results summary skeleton */}
      <div className="flex items-center justify-between animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-48"></div>
        <div className="h-4 bg-gray-200 rounded w-24"></div>
      </div>

      {/* Cards grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: itemsPerPage }, (_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>

      {/* Pagination skeleton */}
      <SkeletonPagination />
    </div>
  )
}

// Individual skeleton components for more granular usage
export const LectureCardSkeleton: React.FC = () => <SkeletonCard />
export const SearchSkeleton: React.FC = () => <SkeletonSearch />
export const FiltersSkeleton: React.FC = () => <SkeletonFilters />
export const PaginationSkeleton: React.FC = () => <SkeletonPagination />

export default LoadingSkeleton