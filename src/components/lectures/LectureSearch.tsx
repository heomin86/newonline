'use client'

import React, { useState, useCallback } from 'react'
import { Search, X } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'

interface LectureSearchProps {
  onSearch: (query: string) => void
  placeholder?: string
  initialValue?: string
  className?: string
  debounceMs?: number
}

export const LectureSearch: React.FC<LectureSearchProps> = ({
  onSearch,
  placeholder = 'Search lectures...',
  initialValue = '',
  className = '',
  debounceMs = 300
}) => {
  const [query, setQuery] = useState(initialValue)
  const [isFocused, setIsFocused] = useState(false)

  // Debounce search to avoid too many API calls
  const debouncedQuery = useDebounce(query, debounceMs)

  // Trigger search when debounced query changes
  React.useEffect(() => {
    onSearch(debouncedQuery)
  }, [debouncedQuery, onSearch])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value)
  }, [])

  const handleClear = useCallback(() => {
    setQuery('')
    onSearch('')
  }, [onSearch])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      onSearch(query)
    }
    if (e.key === 'Escape') {
      handleClear()
    }
  }, [onSearch, query, handleClear])

  return (
    <div className={`relative ${className}`}>
      <div className={`relative flex items-center transition-all duration-200 ${
        isFocused 
          ? 'ring-2 ring-primary-500 border-primary-500' 
          : 'border-gray-300 hover:border-gray-400'
      } border rounded-lg bg-white shadow-sm`}>
        {/* Search Icon */}
        <div className="absolute left-3 flex items-center pointer-events-none">
          <Search className={`w-5 h-5 transition-colors ${
            isFocused ? 'text-primary-500' : 'text-gray-400'
          }`} />
        </div>

        {/* Input Field */}
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-3 text-sm border-0 rounded-lg focus:ring-0 focus:outline-none placeholder-gray-500"
          autoComplete="off"
          spellCheck="false"
        />

        {/* Clear Button */}
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 flex items-center justify-center w-5 h-5 text-gray-400 hover:text-gray-600 transition-colors"
            type="button"
            tabIndex={-1}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Search Suggestions/Results Count (Optional) */}
      {query && query.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 text-xs text-gray-500 px-3">
          Searching for "{query}"...
        </div>
      )}
    </div>
  )
}

export default LectureSearch