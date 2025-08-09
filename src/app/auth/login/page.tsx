import React from 'react'
import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createServerClient, getUser } from '@/lib/supabase/server'
import LoginForm from '@/components/auth/LoginForm'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Sign In | Lecture Platform',
  description: 'Sign in to your account to access lectures and track your learning progress.',
}

interface LoginPageProps {
  searchParams: {
    redirect?: string
    message?: string
    error?: string
  }
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const user = await getUser()
  
  // Redirect if already logged in
  if (user) {
    redirect(searchParams.redirect || '/dashboard')
  }

  const redirectTo = searchParams.redirect || '/dashboard'

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Back to Home Link */}
      <div className="absolute top-4 left-4">
        <Link
          href="/"
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* Main Content */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Display messages from URL params */}
        {searchParams.message && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">{searchParams.message}</p>
          </div>
        )}

        {searchParams.error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{searchParams.error}</p>
          </div>
        )}

        {/* Login Form */}
        <div className="bg-white py-8 px-4 shadow-lg sm:rounded-xl sm:px-10">
          <LoginForm
            redirectTo={redirectTo}
            showHeader={true}
            className="w-full"
          />
        </div>

        {/* Additional Links */}
        <div className="mt-8 text-center space-y-4">
          <div className="text-sm text-gray-600">
            <span>Need help? </span>
            <Link
              href="/support"
              className="text-primary-600 hover:text-primary-500 font-medium"
            >
              Contact Support
            </Link>
          </div>
          
          <div className="text-xs text-gray-500">
            By signing in, you agree to our{' '}
            <Link href="/terms" className="text-primary-600 hover:text-primary-500">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-primary-600 hover:text-primary-500">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}