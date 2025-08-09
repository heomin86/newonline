'use client'

import React, { useState } from 'react'
import { 
  Filter, 
  X, 
  ChevronDown, 
  DollarSign,
  BarChart3,
  Tag
} from 'lucide-react'
import { LectureFilters } from '@/types/database'

interface LectureFiltersComponentProps {
  filters: LectureFilters
  onFilterChange: (filters: LectureFilters) => void
  className?: string
}

const DIFFICULTY_LEVELS = [
  { value: 1, label: 'Beginner', color: 'bg-green-100 text-green-800' },
  { value: 2, label: 'Easy', color: 'bg-green-100 text-green-800' },
  { value: 3, label: 'Intermediate', color: 'bg-yellow-100 text-yellow-800' },
  { value: 4, label: 'Advanced', color: 'bg-red-100 text-red-800' },
  { value: 5, label: 'Expert', color: 'bg-red-100 text-red-800' },
]

const POPULAR_TAGS = [
  'React', 'JavaScript', 'TypeScript', 'Next.js', 'Node.js',
  'Python', 'Django', 'Machine Learning', 'AI', 'Database',
  'AWS', 'Docker', 'Kubernetes', 'DevOps', 'Web Development'
]

export const LectureFiltersComponent: React.FC<LectureFiltersComponentProps> = ({
  filters,
  onFilterChange,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [priceRange, setPriceRange] = useState({
    min: filters.price_min?.toString() || '',
    max: filters.price_max?.toString() || ''
  })

  const handleFilterUpdate = (newFilters: Partial<LectureFilters>) => {
    onFilterChange({ ...filters, ...newFilters })
  }

  const handleTagToggle = (tag: string) => {
    const currentTags = filters.tags || []
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag]
    
    handleFilterUpdate({ tags: newTags.length > 0 ? newTags : undefined })
  }

  const handleDifficultyToggle = (level: number) => {
    handleFilterUpdate({ 
      difficulty_level: filters.difficulty_level === level ? undefined : level 
    })
  }

  const handlePriceRangeChange = (field: 'min' | 'max', value: string) => {
    const newPriceRange = { ...priceRange, [field]: value }
    setPriceRange(newPriceRange)

    // Update filters only if value is valid number or empty
    const numValue = value === '' ? undefined : parseFloat(value)
    if (value === '' || (!isNaN(numValue!) && numValue! >= 0)) {
      handleFilterUpdate({
        [field === 'min' ? 'price_min' : 'price_max']: numValue
      })
    }
  }

  const clearAllFilters = () => {
    onFilterChange({})
    setPriceRange({ min: '', max: '' })
  }

  const hasActiveFilters = Object.keys(filters).some(key => {
    const value = filters[key as keyof LectureFilters]
    return value !== undefined && value !== null && 
           (Array.isArray(value) ? value.length > 0 : true)
  })

  const activeFilterCount = Object.keys(filters).reduce((count, key) => {
    const value = filters[key as keyof LectureFilters]
    if (value !== undefined && value !== null) {
      if (Array.isArray(value)) {
        return count + (value.length > 0 ? value.length : 0)
      }
      return count + 1
    }
    return count
  }, 0)

  return (
    <div className={`bg-white border border-gray-200 rounded-lg ${className}`}>
      {/* Filter Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center space-x-2 text-gray-700 hover:text-gray-900"
        >
          <Filter className="w-5 h-5" />
          <span className="font-medium">Filters</span>
          {activeFilterCount > 0 && (
            <span className="bg-primary-100 text-primary-800 text-xs font-medium px-2 py-1 rounded-full">
              {activeFilterCount}
            </span>
          )}
          <ChevronDown className={`w-4 h-4 transition-transform ${
            isExpanded ? 'rotate-180' : ''
          }`} />
        </button>

        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-gray-500 hover:text-gray-700 flex items-center space-x-1"
          >
            <X className="w-4 h-4" />
            <span>Clear all</span>
          </button>
        )}
      </div>

      {/* Filter Content */}
      {isExpanded && (
        <div className="p-4 space-y-6">
          {/* Price Range */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <DollarSign className="w-4 h-4 text-gray-500" />
              <h3 className="font-medium text-gray-900">Price Range</h3>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex-1">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={(e) => handlePriceRangeChange('min', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  min="0"
                  step="0.01"
                />
              </div>
              <span className="text-gray-400">to</span>
              <div className="flex-1">
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={(e) => handlePriceRangeChange('max', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
          </div>

          {/* Difficulty Level */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <BarChart3 className="w-4 h-4 text-gray-500" />
              <h3 className="font-medium text-gray-900">Difficulty Level</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTY_LEVELS.map((level) => (
                <button
                  key={level.value}
                  onClick={() => handleDifficultyToggle(level.value)}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    filters.difficulty_level === level.value
                      ? level.color
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {level.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <Tag className="w-4 h-4 text-gray-500" />
              <h3 className="font-medium text-gray-900">Topics</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {POPULAR_TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleTagToggle(tag)}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    filters.tags?.includes(tag)
                      ? 'bg-primary-100 text-primary-800 border border-primary-200'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-transparent'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Active Filters Summary */}
          {hasActiveFilters && (
            <div className="pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Active Filters:</h4>
              <div className="flex flex-wrap gap-2">
                {filters.price_min !== undefined && (
                  <span className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-md">
                    Min: ${filters.price_min}
                    <button
                      onClick={() => handleFilterUpdate({ price_min: undefined })}
                      className="ml-1 text-blue-600 hover:text-blue-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                
                {filters.price_max !== undefined && (
                  <span className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-md">
                    Max: ${filters.price_max}
                    <button
                      onClick={() => handleFilterUpdate({ price_max: undefined })}
                      className="ml-1 text-blue-600 hover:text-blue-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                
                {filters.difficulty_level && (
                  <span className="inline-flex items-center px-2 py-1 text-xs bg-green-100 text-green-800 rounded-md">
                    {DIFFICULTY_LEVELS.find(l => l.value === filters.difficulty_level)?.label}
                    <button
                      onClick={() => handleFilterUpdate({ difficulty_level: undefined })}
                      className="ml-1 text-green-600 hover:text-green-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                
                {filters.tags?.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-md"
                  >
                    {tag}
                    <button
                      onClick={() => handleTagToggle(tag)}
                      className="ml-1 text-purple-600 hover:text-purple-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default LectureFiltersComponent